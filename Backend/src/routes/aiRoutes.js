import express from 'express';
import { grammarCheck, spellingCheck, chatWithAI, evaluateWriting, getWritingHistory } from '../controllers/aiController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.post('/grammar/check', protect, grammarCheck);
router.post('/spelling/check', protect, spellingCheck);
router.post('/chat', protect, chatWithAI);
router.post('/writing/evaluate', protect, evaluateWriting);
router.get('/writing/history/:userId', protect, getWritingHistory);

export default router;
