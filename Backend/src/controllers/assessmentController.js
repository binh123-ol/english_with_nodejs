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

export const submitAssessment = async (req, res) => {
  try {
    const { assessmentId } = req.params;
    const assessment = await LevelAssessment.findOne({ assessmentId });
    if (!assessment) return res.status(404).json({ message: 'Assessment not found' });

    assessment.completedAt = new Date();
    assessment.overallScore = 70; // Hypo
    assessment.overallLevel = 2; // Intermediate
    
    await assessment.save();
    await User.findByIdAndUpdate(assessment.user, { assessmentCompleted: true, currentLevel: 2 });
    res.json(assessment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
