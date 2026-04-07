import express from 'express';
import { 
  getLessons, 
  getLessonById, 
  createLesson, 
  startLesson, 
  completeLesson, 
  updateProgress, 
  getRecommendedLessons, 
  getUserProgress, 
  getLearningPath 
} from '../controllers/lessonController.js';
import { getSubLessons, createSubLesson } from '../controllers/subLessonController.js';
import { protect, adminOnly } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.get('/', protect, getLessons);
router.get('/:id', protect, getLessonById);
router.post('/', protect, adminOnly, createLesson);

router.get('/:id/sub-lessons', protect, getSubLessons);
router.post('/:id/sub-lessons', protect, adminOnly, createSubLesson);

// Progress routes
router.post('/users/:userId/start/:lessonId', protect, startLesson);
router.post('/users/:userId/complete/:lessonId', protect, completeLesson);
router.put('/users/:userId/progress/:lessonId', protect, updateProgress);

// Recommendation & Statistics
router.get('/users/:userId/recommended', protect, getRecommendedLessons);
router.get('/users/:userId/progress', protect, getUserProgress);
router.get('/users/:userId/learning-path', protect, getLearningPath);

export default router;
