import Session from '../models/Session.js';
import UserAnswer from '../models/UserAnswer.js';
import Exam from '../models/Exam.js';
import Question from '../models/Question.js';
import Option from '../models/Option.js';
import User from '../models/User.js';
import mongoose from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

// Helper: resolve UUID or ObjectId -> Session with exam populated
const findSession = async (id) => {
  if (mongoose.Types.ObjectId.isValid(id)) {
    return await Session.findById(id).populate('exam');
  }
  return await Session.findOne({ sessionId: id }).populate('exam');
};

// @desc    Get all exam sessions (admin)
// @route   GET /api/sessions
export const getAllSessions = async (req, res) => {
  try {
    const sessions = await Session.find()
      .populate('user', 'username email')
      .populate('exam', 'title examType')
      .sort({ createdAt: -1 });
    res.json(sessions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create/start a new exam session
// @route   POST /api/sessions
export const createSession = async (req, res) => {
  try {
    // Support query params or body
    const userId = req.query.userId || req.body.userId;
    const examId = req.query.examId || req.body.examId;

    // Resolve Exam
    let exam = mongoose.Types.ObjectId.isValid(examId)
      ? await Exam.findById(examId)
      : await Exam.findOne({ examId });
    if (!exam) return res.status(404).json({ message: 'Exam not found' });

    // Resolve User
    let user = mongoose.Types.ObjectId.isValid(userId)
      ? await User.findById(userId)
      : await User.findOne({ userId });
    if (!user) return res.status(404).json({ message: 'User not found' });

    const session = await Session.create({
      sessionId: uuidv4(),
      user: user._id,
      exam: exam._id,
      startedAt: new Date()
    });

    await session.populate('exam');
    res.status(201).json(session);
  } catch (error) {
    console.error('Error creating session:', error);
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get session by ID (UUID or ObjectId)
// @route   GET /api/sessions/:id
export const getSessionById = async (req, res) => {
  try {
    const session = await findSession(req.params.id);
    if (!session) return res.status(404).json({ message: 'Session not found' });
    res.json(session);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Submit answer to a question in a session
// @route   POST /api/sessions/:id/answers
export const submitAnswer = async (req, res) => {
  try {
    const { id } = req.params;
    const { questionId, selectedOptionId, textResponse } = req.body;

    const session = await findSession(id);
    if (!session) return res.status(404).json({ message: 'Session not found' });

    // Resolve Question by UUID or ObjectId
    let question = mongoose.Types.ObjectId.isValid(questionId)
      ? await Question.findById(questionId)
      : await Question.findOne({ questionId });
    if (!question) return res.status(404).json({ message: 'Question not found' });

    let isCorrect = false;
    let scoreEarned = 0;
    let resolvedOption = null;

    if (selectedOptionId) {
      resolvedOption = mongoose.Types.ObjectId.isValid(selectedOptionId)
        ? await Option.findById(selectedOptionId)
        : await Option.findOne({ optionId: selectedOptionId });
      if (resolvedOption) {
        isCorrect = resolvedOption.isCorrect;
        scoreEarned = isCorrect ? (question.scorePoints || 1) : 0;
      }
    } else if (textResponse) {
      const expected = (question.correctAnswerText || '').trim().toLowerCase();
      const given = textResponse.trim().toLowerCase();
      isCorrect = expected !== '' && expected === given;
      scoreEarned = isCorrect ? (question.scorePoints || 1) : 0;
    }

    // Upsert: one answer per question per session
    const existingAnswer = await UserAnswer.findOne({
      session: session._id,
      question: question._id
    });

    let answer;
    if (existingAnswer) {
      existingAnswer.selectedOption = resolvedOption ? resolvedOption._id : null;
      existingAnswer.textResponse = textResponse || null;
      existingAnswer.isCorrect = isCorrect;
      existingAnswer.scoreEarned = scoreEarned;
      existingAnswer.answeredAt = new Date();
      await existingAnswer.save();
      answer = existingAnswer;
    } else {
      answer = await UserAnswer.create({
        answerId: uuidv4(),
        session: session._id,
        question: question._id,
        selectedOption: resolvedOption ? resolvedOption._id : null,
        textResponse: textResponse || null,
        isCorrect,
        scoreEarned,
        answeredAt: new Date()
      });
    }

    await answer.populate(['question', 'selectedOption']);
    res.status(201).json(answer);
  } catch (error) {
    console.error('Error submitting answer:', error);
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get answers for a session
// @route   GET /api/sessions/:sessionId/answers
export const getSessionAnswers = async (req, res) => {
  try {
    const session = await findSession(req.params.sessionId || req.params.id);
    if (!session) return res.status(404).json({ message: 'Session not found' });

    const answers = await UserAnswer.find({ session: session._id })
      .populate({ path: 'question', select: 'questionId textContent questionType scorePoints correctAnswerText' })
      .populate({ path: 'selectedOption', select: 'optionId optionText isCorrect' })
      .sort({ createdAt: 1 });
    res.json(answers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Finish/grade an exam session
// @route   POST /api/sessions/:id/finish
export const finishSession = async (req, res) => {
  try {
    const session = await findSession(req.params.id);
    if (!session) return res.status(404).json({ message: 'Session not found' });

    const answers = await UserAnswer.find({ session: session._id }).populate('question');

    const totalCorrect = answers.filter(a => a.isCorrect).length;
    const totalScore = answers.reduce((sum, a) => sum + (a.scoreEarned || 0), 0);
    const maxScore = session.exam?.totalScore || 40;
    const bandScore = Math.round((totalScore / maxScore) * 9 * 2) / 2;

    session.finishedAt = new Date();
    session.totalCorrect = totalCorrect;
    session.finalScore = totalScore;
    session.bandScore = bandScore;
    await session.save();

    if (session.user) {
      const xpEarned = Math.round(totalScore * 2);
      await User.findByIdAndUpdate(session.user, { $inc: { totalXP: xpEarned } });
    }

    await session.populate([
      { path: 'user', select: 'username email' },
      { path: 'exam', select: 'title examType totalScore durationMinutes' }
    ]);

    res.json({ ...session.toObject(), totalCorrect, finalScore: totalScore, bandScore });
  } catch (error) {
    console.error('Error finishing session:', error);
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get exam sessions by exam ID (admin)
// @route   GET /api/sessions/exam/:examId
export const getSessionsByExam = async (req, res) => {
  try {
    const { examId } = req.params;
    let exam = mongoose.Types.ObjectId.isValid(examId)
      ? await Exam.findById(examId)
      : await Exam.findOne({ examId });
    if (!exam) return res.status(404).json({ message: 'Exam not found' });

    const sessions = await Session.find({ exam: exam._id })
      .populate('user', 'username email')
      .sort({ startedAt: -1 });
    res.json(sessions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete session (admin)
// @route   DELETE /api/sessions/:id
export const deleteSession = async (req, res) => {
  try {
    const session = await findSession(req.params.id);
    if (!session) return res.status(404).json({ message: 'Session not found' });
    await Session.findByIdAndDelete(session._id);
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
