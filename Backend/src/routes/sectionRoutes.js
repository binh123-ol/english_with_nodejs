import express from 'express';
import { getSectionQuestions, createSectionQuestion, deleteSection } from '../controllers/examController.js';
import { protect, adminOnly } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.get('/:sectionId/questions', protect, getSectionQuestions);
router.post('/:sectionId/questions', protect, adminOnly, createSectionQuestion);
router.delete('/:id', protect, adminOnly, deleteSection);

export default router;
