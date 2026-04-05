import Exam from '../models/Exam.js';
import User from '../models/User.js';
import Session from '../models/Session.js';
import Section from '../models/Section.js';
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
