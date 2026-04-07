import express from 'express';
import { 
  getAllSessions, 
  getSessionById, 
  deleteSession, 
  getSessionsByExam, 
  getSessionAnswers,
  createSession,
  submitAnswer,
  finishSession
} from '../controllers/sessionController.js';
import { protect, adminOnly } from '../middlewares/authMiddleware.js';

const router = express.Router();

// User routes (any logged in user)
router.post('/', protect, createSession); // Start session
router.get('/:id', protect, getSessionById);
router.post('/:id/answers', protect, submitAnswer); // Submit answer
router.get('/:sessionId/answers', protect, getSessionAnswers); // Get answers for current session
router.post('/:id/finish', protect, finishSession); // Finish exam

// Admin routes
router.get('/', protect, adminOnly, getAllSessions);
router.get('/exam/:examId', protect, adminOnly, getSessionsByExam);
router.delete('/:id', protect, adminOnly, deleteSession);

export default router;
