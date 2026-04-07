import express from 'express';
import { 
  getAllAssessmentQuestions,
  getQuestionsBySkill,
  getQuestionById,
  createQuestion,
  updateQuestion,
  deleteQuestion,
  createTemplate,
  getAssessmentsByUser,
  getLatestAssessment,
  startAssessment,
  getAssessmentQuestions,
  submitAssessment 
} from '../controllers/assessmentController.js';
import { protect, adminOnly } from '../middlewares/authMiddleware.js';

const router = express.Router();

// Question management
router.get('/questions', protect, adminOnly, getAllAssessmentQuestions);
router.get('/questions/skill/:skill', protect, adminOnly, getQuestionsBySkill);
router.get('/questions/:id', protect, adminOnly, getQuestionById);
router.post('/questions', protect, adminOnly, createQuestion);
router.put('/questions/:id', protect, adminOnly, updateQuestion);
router.delete('/questions/:id', protect, adminOnly, deleteQuestion);

// Template management
router.post('/templates/:name', protect, adminOnly, createTemplate);

// User assessment logs
router.get('/users/:userId', protect, getAssessmentsByUser);
router.get('/users/:userId/latest', protect, getLatestAssessment);
router.post('/users/:userId', protect, startAssessment);

// User endpoints (existing)
router.get('/:assessmentId/questions', protect, getAssessmentQuestions);
router.post('/:assessmentId/submit', protect, submitAssessment);

export default router;
