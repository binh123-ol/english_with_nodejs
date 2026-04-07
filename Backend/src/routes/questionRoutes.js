import express from 'express';
import { updateQuestion, deleteQuestion, getQuestionOptions, createQuestionOption } from '../controllers/examController.js';
import { protect, adminOnly } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.put('/:id', protect, adminOnly, updateQuestion);
router.delete('/:id', protect, adminOnly, deleteQuestion);
router.get('/:questionId/options', protect, getQuestionOptions);
router.post('/:questionId/options', protect, adminOnly, createQuestionOption);

export default router;
