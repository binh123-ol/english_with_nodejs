import express from 'express';
import { startConversation, sendMessage, endConversation, getUserConversations, getConversationMessages } from '../controllers/conversationController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.post('/users/:userId/start', protect, startConversation);
router.post('/:conversationId/messages', protect, sendMessage);
router.post('/:conversationId/end', protect, endConversation);
router.get('/users/:userId', protect, getUserConversations);
router.get('/:conversationId/messages', protect, getConversationMessages);

export default router;
