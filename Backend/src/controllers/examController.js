import Exam from '../models/Exam.js';
import User from '../models/User.js';
import Session from '../models/Session.js';
import Section from '../models/Section.js';
import Question from '../models/Question.js';
import Option from '../models/Option.js';
import { v4 as uuidv4 } from 'uuid';
import mongoose from 'mongoose';

export const createExam = async (req, res) => {
  try {
    const { title, examType, level, target, durationMinutes, totalScore } = req.body;
    const exam = await Exam.create({
      examId: uuidv4(),
      title,
      examType,
      level,
      target,
      durationMinutes,
      totalScore
    });
    res.status(201).json(exam);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const getAllExams = async (req, res) => {
  try {
    const exams = await Exam.find({ isActive: true });
    res.json(exams);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getExamById = async (req, res) => {
  try {
    const { id } = req.params;
    let exam = null;
    if (mongoose.Types.ObjectId.isValid(id)) {
      exam = await Exam.findById(id);
    } else {
      exam = await Exam.findOne({ examId: id });
    }
    if (!exam) return res.status(404).json({ message: 'Exam not found' });
    res.json(exam);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getExamSections = async (req, res) => {
  try {
    const { id } = req.params;
    let exam = null;
    if (mongoose.Types.ObjectId.isValid(id)) {
      exam = await Exam.findById(id);
    } else {
      exam = await Exam.findOne({ examId: id });
    }
    if (!exam) return res.status(404).json({ message: 'Exam not found' });
    
    const sections = await Section.find({ exam: exam._id }).sort({ orderIndex: 1 });
    res.json(sections);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateExam = async (req, res) => {
  try {
    const exam = await Exam.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!exam) return res.status(404).json({ message: 'Exam not found' });
    res.json(exam);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteExam = async (req, res) => {
  try {
    const exam = await Exam.findByIdAndDelete(req.params.id);
    if (!exam) return res.status(404).json({ message: 'Exam not found' });
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getUserExamSessions = async (req, res) => {
  try {
    const { userId } = req.params;
    let queryUserId = userId;
    if (mongoose.Types.ObjectId.isValid(userId)) {
      queryUserId = userId;
    } else {
      const user = await User.findOne({ userId });
      if (user) queryUserId = user._id;
    }
    const sessions = await Session.find({ user: queryUserId }).sort({ startedAt: -1 }).populate('exam');
    res.json(sessions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getRecommendedExams = async (req, res) => {
  try {
    const { userId } = req.params;
    let user = null;
    if (mongoose.Types.ObjectId.isValid(userId)) {
      user = await User.findById(userId);
    } else {
      user = await User.findOne({ userId });
    }
    if (!user) return res.status(404).json({ message: 'User not found' });

    let level = user.currentLevel || 0;
    let target = user.levelTarget;

    let query = { level, isActive: true };
    if (target) query.target = target;

    let exams = await Exam.find(query);
    if (exams.length === 0 && target) {
      // Fallback to level only
      exams = await Exam.find({ level, isActive: true });
    }

    res.json(exams);
  } catch (error) {
    res.status(500).json({ message: error.message, stack: error.stack });
  }
};

// Section Management
export const createSection = async (req, res) => {
  try {
    const { id } = req.params; // examId
    const { title, instructionText, orderIndex } = req.body;
    const exam = await Exam.findOne({ examId: id });
    if (!exam) return res.status(404).json({ message: 'Exam not found' });

    const section = await Section.create({
      sectionId: uuidv4(),
      exam: exam._id,
      title,
      instructionText,
      orderIndex: orderIndex || 1
    });
    res.status(201).json(section);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteSection = async (req, res) => {
  try {
    const { id } = req.params;
    const section = await Section.findOneAndDelete({ sectionId: id });
    if (!section) return res.status(404).json({ message: 'Section not found' });
    
    // Also delete all questions in this section
    const questions = await Question.find({ section: section._id });
    for (const q of questions) {
      await Option.deleteMany({ question: q._id });
    }
    await Question.deleteMany({ section: section._id });

    res.status(204).send();
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Question Management
export const getSectionQuestions = async (req, res) => {
  try {
    const { sectionId } = req.params;
    const section = await Section.findOne({ sectionId });
    if (!section) return res.status(404).json({ message: 'Section not found' });
    
    const questions = await Question.find({ section: section._id });
    res.json(questions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createSectionQuestion = async (req, res) => {
  try {
    const { sectionId } = req.params;
    const { questionType, skillType, textContent, scorePoints, correctAnswerText } = req.body;
    const section = await Section.findOne({ sectionId });
    if (!section) return res.status(404).json({ message: 'Section not found' });

    const question = await Question.create({
      questionId: uuidv4(),
      section: section._id,
      questionType,
      skillType,
      textContent,
      scorePoints,
      correctAnswerText
    });
    res.status(201).json(question);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const updateQuestion = async (req, res) => {
  try {
    const { id } = req.params;
    const question = await Question.findOneAndUpdate({ questionId: id }, req.body, { new: true });
    if (!question) return res.status(404).json({ message: 'Question not found' });
    res.json(question);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteQuestion = async (req, res) => {
  try {
    const { id } = req.params;
    const question = await Question.findOneAndDelete({ questionId: id });
    if (!question) return res.status(404).json({ message: 'Question not found' });
    
    // Also delete options
    await Option.deleteMany({ question: question._id });

    res.status(204).send();
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Option Management
export const getQuestionOptions = async (req, res) => {
  try {
    const { questionId } = req.params;
    const question = await Question.findOne({ questionId });
    if (!question) return res.status(404).json({ message: 'Question not found' });
    
    const options = await Option.find({ question: question._id });
    res.json(options);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createQuestionOption = async (req, res) => {
  try {
    const { questionId } = req.params;
    const { optionText, isCorrect, explanation } = req.body;
    const question = await Question.findOne({ questionId });
    if (!question) return res.status(404).json({ message: 'Question not found' });

    const option = await Option.create({
      optionId: uuidv4(),
      question: question._id,
      optionText,
      isCorrect,
      explanation
    });
    res.status(201).json(option);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteOption = async (req, res) => {
  try {
    const { id } = req.params;
    const option = await Option.findOneAndDelete({ optionId: id });
    if (!option) return res.status(404).json({ message: 'Option not found' });
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
