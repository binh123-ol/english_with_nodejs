import express from 'express';
import { getAllSessions, getSessionById, deleteSession } from '../controllers/sessionController.js';
import { protect, adminOnly } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.get('/', protect, adminOnly, getAllSessions);
router.get('/:id', protect, getSessionById);
router.delete('/:id', protect, adminOnly, deleteSession);

export default router;
