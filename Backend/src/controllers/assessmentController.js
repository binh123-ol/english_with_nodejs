import mongoose from 'mongoose';
import LevelAssessment from '../models/LevelAssessment.js';
import AssessmentQuestion from '../models/AssessmentQuestion.js';
import User from '../models/User.js';
import { v4 as uuidv4 } from 'uuid';

// @desc    Get all assessment questions (Flat list for Admin)
// @route   GET /api/assessments/questions
// @access  Private/Admin
export const getAllAssessmentQuestions = async (req, res) => {
  try {
    const questions = await AssessmentQuestion.find().sort({ skillType: 1, orderIndex: 1 });
    const transformed = questions.map(q => {
      const obj = q.toObject();
      if (!obj.questionId) obj.questionId = obj._id.toString();
      return obj;
    });
    res.json(transformed);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get questions by skill
// @route   GET /api/assessments/questions/skill/:skill
export const getQuestionsBySkill = async (req, res) => {
  try {
    const { skill } = req.params;
    const questions = await AssessmentQuestion.find({ skillType: skill }).sort({ orderIndex: 1 });
    const transformed = questions.map(q => {
      const obj = q.toObject();
      if (!obj.questionId) obj.questionId = obj._id.toString();
      return obj;
    });
    res.json(transformed);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single question
// @route   GET /api/assessments/questions/:id
export const getQuestionById = async (req, res) => {
  try {
    const { id } = req.params;
    let question = await AssessmentQuestion.findOne({ questionId: id });
    if (!question && mongoose.Types.ObjectId.isValid(id)) {
      question = await AssessmentQuestion.findById(id);
    }
    if (!question) return res.status(404).json({ message: 'Question not found' });
    const obj = question.toObject();
    if (!obj.questionId) obj.questionId = obj._id.toString();
    res.json(obj);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create question
// @route   POST /api/assessments/questions
export const createQuestion = async (req, res) => {
  try {
    const newQuestion = new AssessmentQuestion({
      ...req.body,
      questionId: uuidv4()
    });
    const saved = await newQuestion.save();
    res.status(201).json(saved);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update question
// @route   PUT /api/assessments/questions/:id
export const updateQuestion = async (req, res) => {
  try {
    const { id } = req.params;
    let question = await AssessmentQuestion.findOne({ questionId: id });
    if (!question && mongoose.Types.ObjectId.isValid(id)) {
      question = await AssessmentQuestion.findById(id);
    }
    if (!question) return res.status(404).json({ message: 'Question not found' });

    Object.assign(question, req.body);
    const updated = await question.save();
    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete question
// @route   DELETE /api/assessments/questions/:id
export const deleteQuestion = async (req, res) => {
  try {
    const { id } = req.params;
    let question = await AssessmentQuestion.findOneAndDelete({ questionId: id });
    if (!question && mongoose.Types.ObjectId.isValid(id)) {
      question = await AssessmentQuestion.findByIdAndDelete(id);
    }
    if (!question) return res.status(404).json({ message: 'Question not found' });
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user assessments
// @route   GET /api/assessments/users/:userId
export const getAssessmentsByUser = async (req, res) => {
  try {
    const { userId } = req.params;
    let query = {};
    if (userId && userId !== 'null' && userId !== 'undefined') {
       if (mongoose.Types.ObjectId.isValid(userId)) {
          query.user = userId;
       } else {
          const user = await User.findOne({ userId });
          if (!user) return res.json([]);
          query.user = user._id;
       }
    }
    const assessments = await LevelAssessment.find(query).populate('user', 'username email').sort({ completedAt: -1 });
    res.json(assessments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get latest assessment for a user
// @route   GET /api/assessments/users/:userId/latest
export const getLatestAssessment = async (req, res) => {
  try {
    const { userId } = req.params;
    const userObj = await User.findOne({ userId });
    const dbUserId = userObj ? userObj._id : (mongoose.Types.ObjectId.isValid(userId) ? userId : null);
    
    if (!dbUserId) return res.status(404).json({ message: 'User not found' });
    
    const latestAssessment = await LevelAssessment.findOne({ user: dbUserId }).sort({ completedAt: -1 });
    if (!latestAssessment) {
      return res.status(404).json({ message: 'No assessment found' });
    }
    res.json(latestAssessment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Start/Create new assessment session
// @route   POST /api/assessments/users/:userId
export const startAssessment = async (req, res) => {
  try {
    const { userId } = req.params;
    let user = await User.findOne({ userId });
    if (!user && mongoose.Types.ObjectId.isValid(userId)) {
      user = await User.findById(userId);
    }

    if (!user) return res.status(404).json({ message: 'User not found' });

    const newAssessment = new LevelAssessment({
      assessmentId: uuidv4(),
      user: user._id,
      overallScore: 0,
      overallLevel: 0
    });

    const savedAssessment = await newAssessment.save();
    res.status(201).json(savedAssessment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create template (Mock implementation)
// @route   POST /api/assessments/templates/:name
export const createTemplate = async (req, res) => {
  try {
    const { name } = req.params;
    // Real implementation would seed specific sequence of questions
    res.status(201).json({ message: `Template "${name}" created (seeded) successfully.` });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getAssessmentQuestions = async (req, res) => {
  try {
    const questions = await AssessmentQuestion.find().sort({ orderIndex: 1 });
    
    // Group questions by skillType
    const questionsBySkill = questions.reduce((acc, q) => {
      if (!acc[q.skillType]) {
        acc[q.skillType] = [];
      }
      acc[q.skillType].push(q);
      return acc;
    }, {});

    res.json({ questionsBySkill });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const submitAssessment = async (req, res) => {
  try {
    const { assessmentId } = req.params;
    const userAnswers = req.body; // Array of { questionId, selectedOptionId, textResponse, audioFileUrl }

    const assessment = await LevelAssessment.findOne({ assessmentId });
    if (!assessment) return res.status(404).json({ message: 'Assessment not found' });

    // Get all questions to grade
    const allQuestions = await AssessmentQuestion.find();
    
    const skillScores = {
      LISTENING: { earned: 0, total: 0 },
      READING: { earned: 0, total: 0 },
      WRITING: { earned: 0, total: 0 },
      SPEAKING: { earned: 0, total: 0 },
      GRAMMAR: { earned: 0, total: 0 },
      VOCABULARY: { earned: 0, total: 0 }
    };

    // Calculate scores for each skill
    allQuestions.forEach(question => {
      const skill = question.skillType;
      const points = question.scorePoints || 10;
      skillScores[skill].total += points;

      const userAnswer = userAnswers.find(ua => ua.questionId === question.questionId);
      if (!userAnswer) return;

      let isCorrect = false;

      if (question.questionType === 'MULTIPLE_CHOICE') {
        const selectedOption = question.options.find(opt => 
          opt._id.toString() === userAnswer.selectedOptionId || 
          opt.id === userAnswer.selectedOptionId
        );
        if (selectedOption && selectedOption.isCorrect) {
          isCorrect = true;
        }
      } else if (question.questionType === 'TRUE_FALSE') {
        if (userAnswer.textResponse === question.correctAnswerText) {
          isCorrect = true;
        }
      } else if (question.questionType === 'FILL_BLANK' || question.questionType === 'TEXT_INPUT') {
        // Standard check for short answers, for WRITING/SPEAKING we might just give partial credit or use AI
        if (question.correctAnswerText && userAnswer.textResponse) {
          if (userAnswer.textResponse.toLowerCase().trim() === question.correctAnswerText.toLowerCase().trim()) {
            isCorrect = true;
          }
        } else if (question.skillType === 'WRITING' || question.skillType === 'SPEAKING') {
          // For now, give full points if they answered anything for writing/speaking demo
          if (userAnswer.textResponse || userAnswer.audioFileUrl) {
            isCorrect = true;
          }
        }
      }

      if (isCorrect) {
        skillScores[skill].earned += points;
      }
    });

    // Calculate percentages
    const calculatePercent = (skill) => {
      const { earned, total } = skillScores[skill];
      return total > 0 ? (earned / total) * 100 : 0;
    };

    assessment.listeningScore = calculatePercent('LISTENING');
    assessment.readingScore = calculatePercent('READING');
    assessment.writingScore = calculatePercent('WRITING');
    assessment.speakingScore = calculatePercent('SPEAKING');
    assessment.grammarScore = calculatePercent('GRAMMAR');
    assessment.vocabularyScore = calculatePercent('VOCABULARY');

    // Overall score as average of available skills
    const scoresArray = Object.values(skillScores).filter(s => s.total > 0);
    const totalEarned = scoresArray.reduce((sum, s) => sum + s.earned, 0);
    const totalPossible = scoresArray.reduce((sum, s) => sum + s.total, 0);
    
    assessment.overallScore = totalPossible > 0 ? (totalEarned / totalPossible) * 100 : 0;

    // Determine level: 0-20: A1(0), 21-40: A2(1), 41-60: B1(2), 61-80: B2(3), 81-90: C1(4), 91-100: C2(5)
    let level = 0;
    if (assessment.overallScore > 90) level = 5;
    else if (assessment.overallScore > 80) level = 4;
    else if (assessment.overallScore > 60) level = 3;
    else if (assessment.overallScore > 40) level = 2;
    else if (assessment.overallScore > 20) level = 1;

    assessment.overallLevel = level;
    assessment.completedAt = new Date();
    
    await assessment.save();

    await User.findByIdAndUpdate(assessment.user, { 
      assessmentCompleted: true, 
      currentLevel: level 
    });

    res.json(assessment);
  } catch (error) {
    console.error('Error submitting assessment:', error);
    res.status(500).json({ message: error.message });
  }
};
