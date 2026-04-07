import express from 'express';
import { deleteOption } from '../controllers/examController.js';
import { protect, adminOnly } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.delete('/:id', protect, adminOnly, deleteOption);

export default router;
