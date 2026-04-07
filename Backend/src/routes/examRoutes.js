import express from 'express';
import { createExam, getAllExams, getExamById, updateExam, deleteExam, getUserExamSessions, getRecommendedExams, getExamSections, createSection } from '../controllers/examController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.post('/', protect, createExam);
router.get('/', protect, getAllExams);
router.get('/:id', protect, getExamById);
router.get('/:id/sections', protect, getExamSections);
router.post('/:id/sections', protect, createSection);
router.put('/:id', protect, updateExam);
router.delete('/:id', protect, deleteExam);
router.get('/users/:userId/sessions', protect, getUserExamSessions);
router.get('/users/:userId/recommended', protect, getRecommendedExams);

export default router;
