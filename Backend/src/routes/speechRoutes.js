import express from 'express';
import { analyzeSpeech } from '../controllers/speechController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.post('/analyze', protect, analyzeSpeech);

export default router;
