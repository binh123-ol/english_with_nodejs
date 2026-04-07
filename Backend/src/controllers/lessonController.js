import Lesson from '../models/Lesson.js';
import LearningPath from '../models/LearningPath.js';
import UserProgress from '../models/UserProgress.js';
import User from '../models/User.js';
import * as analyticsService from '../services/analyticsService.js';

import * as recommendationService from '../services/recommendationService.js';
import { v4 as uuidv4 } from 'uuid';
import mongoose from 'mongoose';

// @desc    Lấy tất cả bài học
// @route   GET /api/lessons
export const getLessons = async (req, res) => {
  try {
    const { level, type } = req.query;
    
    // Build query
    const query = {};
    if (level) query.level = parseInt(level);
    if (type) query.lessonType = type;

    const lessons = await Lesson.find(query).sort({ orderIndex: 1 });

    res.json(lessons);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Lỗi server khi load danh sách bài học' });
  }
};

export const getLessonById = async (req, res) => {
  try {
    const { id } = req.params;
    let lesson = null;
    if (mongoose.Types.ObjectId.isValid(id)) {
      lesson = await Lesson.findById(id);
    } else {
      lesson = await Lesson.findOne({ lessonId: id });
    }

    if (lesson) {
      res.json(lesson);
    } else {
      res.status(404).json({ message: 'Không tìm thấy bài học' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Lỗi server khi tải chi tiết bài học', stack: error.stack });
  }
};

// @desc    Tạo bài học mới
// @route   POST /api/lessons
export const createLesson = async (req, res) => {
  try {
    const lesson = await Lesson.create({ ...req.body, lessonId: uuidv4() });
    res.status(201).json(lesson);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const startLesson = async (req, res) => {
  try {
    const { userId, lessonId } = req.params;
    let actualLessonId = lessonId;
    if (!mongoose.Types.ObjectId.isValid(lessonId)) {
      const lesson = await Lesson.findOne({ lessonId });
      if (lesson) actualLessonId = lesson._id;
    }
    let actualUserId = userId;
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      actualUserId = req.user ? req.user._id : userId;
    }

    let path = await LearningPath.findOne({ user: actualUserId, lesson: actualLessonId });
    if (!path) {
      path = await LearningPath.create({
        pathId: uuidv4(),
        user: actualUserId,
        lesson: actualLessonId,
        status: 'IN_PROGRESS',
        progressPercentage: 0,
        startedAt: new Date()
      });
    } else {
      path.status = 'IN_PROGRESS';
      path.startedAt = path.startedAt || new Date();
      await path.save();
    }
    res.status(201).json(path);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const completeLesson = async (req, res) => {
  try {
    const { userId, lessonId } = req.params;
    const accuracyPercentage = parseFloat(req.query.accuracyPercentage || 0);

    // Resolve Lesson ID
    let lesson = null;
    if (mongoose.Types.ObjectId.isValid(lessonId)) {
      lesson = await Lesson.findById(lessonId);
    } else {
      lesson = await Lesson.findOne({ lessonId });
    }
    if (!lesson) return res.status(404).json({ message: 'Lesson not found' });

    // Resolve User ID
    let user = null;
    if (mongoose.Types.ObjectId.isValid(userId)) {
      user = await User.findById(userId);
    } else {
      // Check if req.user is populated or find by custom userId field
      user = req.user || await User.findOne({ userId });
    }
    if (!user) return res.status(404).json({ message: 'User not found' });

    const path = await LearningPath.findOneAndUpdate(
      { user: user._id, lesson: lesson._id },
      { status: 'COMPLETED', progressPercentage: 100, completedAt: new Date() },
      { new: true, upsert: true }
    );

    const xpEarned = lesson.xpReward || 10;

    await UserProgress.findOneAndUpdate(
      { user: user._id, referenceId: lesson._id, progressType: 'LESSON' },
      { 
        status: 'COMPLETED', 
        progressPercentage: 100, 
        accuracyPercentage,
        xpEarned: xpEarned,
        completedAt: new Date(),
        lastAccessedAt: new Date()
      },
      { new: true, upsert: true }
    );

    // Update daily stats and total XP
    try {
      await analyticsService.updateDailyStatistics(user._id, 'LESSON', xpEarned, 15);
    } catch (err) {
      console.error(`[LessonController] Failed to update analytics: ${err.message}`);
    }

    res.json(path);
  } catch (error) {
    console.error('[LessonController] Error in completeLesson:', error);
    res.status(500).json({ message: error.message });
  }
};


export const updateProgress = async (req, res) => {
  try {
    const { userId, lessonId } = req.params;
    const { progressPercentage, accuracyPercentage } = req.query;

    let actualLessonId = lessonId;
    if (!mongoose.Types.ObjectId.isValid(lessonId)) {
      const l = await Lesson.findOne({ lessonId });
      if (l) actualLessonId = l._id;
    }
    let actualUserId = userId;
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      actualUserId = req.user ? req.user._id : userId;
    }

    const path = await LearningPath.findOneAndUpdate(
      { user: actualUserId, lesson: actualLessonId },
      { progressPercentage, status: 'IN_PROGRESS' },
      { new: true }
    );

    await UserProgress.findOneAndUpdate(
      { user: actualUserId, referenceId: actualLessonId, progressType: 'LESSON' },
      { progressPercentage, accuracyPercentage, status: 'IN_PROGRESS', lastAccessedAt: new Date() },
      { upsert: true }
    );

    res.json(path);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getRecommendedLessons = async (req, res) => {
  try {
    const lessons = await recommendationService.recommendLessonsForWeakAreas(req.params.userId);
    res.json(lessons);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getUserProgress = async (req, res) => {
  try {
    const progress = await UserProgress.find({ user: req.params.userId }).populate('lesson');
    res.json(progress);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getLearningPath = async (req, res) => {
  try {
    const path = await recommendationService.generateLearningPath(req.params.userId);
    res.json(path);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
