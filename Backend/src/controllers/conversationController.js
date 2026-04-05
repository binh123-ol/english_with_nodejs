import mongoose from 'mongoose';
import Conversation from '../models/Conversation.js';
import ConversationMessage from '../models/ConversationMessage.js';
import User from '../models/User.js';
import UserProgress from '../models/UserProgress.js';
import * as aiService from '../services/aiService.js';
import * as analyticsService from '../services/analyticsService.js';
import { v4 as uuidv4 } from 'uuid';

export const startConversation = async (req, res) => {
  try {
    const { userId } = req.params;
    const { topic, difficultyLevel } = req.body;

    let user = await User.findById(userId) || await User.findOne({ userId });
    if (!user) return res.status(404).json({ message: 'User not found' });

    // 1. Create Conversation
    const conversation = await Conversation.create({
      conversationId: uuidv4(),
      user: user._id,
      topic: topic || 'General Practice',
      difficultyLevel: difficultyLevel || user.currentLevel || 'A1',
      status: 'ACTIVE',
      startedAt: new Date()
    });

    // 2. Initial AI Greeting
    const greeting = `Hello ${user.username}, how can I help you improve your speaking skills today?`;
    let translation = "";
    try {
      translation = await aiService.translateText(greeting);
    } catch (aiError) {
      console.warn('AI Greeting Translation failed:', aiError.message);
    }

    // 3. Create First AI Message
    await ConversationMessage.create({
      messageId: uuidv4(),
      conversation: conversation._id,
      senderType: 'AI',
      content: greeting,
      feedback: translation ? `TRANSLATION:${translation}` : ``,
      sentAt: new Date()
    });

    conversation.messagesCount = 1;
    await conversation.save();

    res.status(201).json(conversation);
  } catch (error) {
    console.error('START CONVERSATION ERROR:', error);
    res.status(500).json({ message: error.message, stack: error.stack });
  }
};

export const sendMessage = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const { message } = req.body;

    let conversation = null;
    if (mongoose.Types.ObjectId.isValid(conversationId)) {
      conversation = await Conversation.findById(conversationId);
    }
    if (!conversation) {
      conversation = await Conversation.findOne({ conversationId });
    }

    if (!conversation || conversation.status !== 'ACTIVE') {
      return res.status(400).json({ message: 'Conversation not active' });
    }

    const userMsg = await ConversationMessage.create({
      messageId: uuidv4(),
      conversation: conversation._id,
      senderType: 'USER',
      content: message,
      sentAt: new Date()
    });

    let aiMsg = null;
    try {
      let aiResponseText = "";
      let translation = "";

      try {
        aiResponseText = await aiService.generateAIResponse(message, conversation.topic);
        translation = await aiService.translateText(aiResponseText);
      } catch (innerAiError) {
        console.error('AI API Fallback triggered:', innerAiError.message);
        aiResponseText = "I'm listening! Tell me more about that.";
        translation = "Tôi đang lắng nghe đây! Bạn hãy nói rõ hơn được không?";
      }

      aiMsg = await ConversationMessage.create({
        messageId: uuidv4(),
        conversation: conversation._id,
        senderType: 'AI',
        content: aiResponseText,
        feedback: translation ? `TRANSLATION:${translation}` : "",
        sentAt: new Date()
      });

      conversation.messagesCount += 2;
      await conversation.save();
    } catch (aiOuterError) {
      console.error('Critical AI error in sendMessage:', aiOuterError.message);
    }

    res.status(201).json({ userMsg, aiMsg });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const endConversation = async (req, res) => {
  try {
    const { conversationId } = req.params;
    
    let conversation = null;
    if (mongoose.Types.ObjectId.isValid(conversationId)) {
      conversation = await Conversation.findById(conversationId).populate('user');
    }
    if (!conversation) {
      conversation = await Conversation.findOne({ conversationId }).populate('user');
    }

    if (!conversation) return res.status(404).json({ message: 'Conversation not found' });

    conversation.status = 'COMPLETED';
    conversation.endedAt = new Date();
    
    const xpEarned = Math.min(conversation.messagesCount * 2, 50);
    conversation.xpEarned = xpEarned;
    await conversation.save();

    // Progress and Analytics
    await UserProgress.create({
      progressId: uuidv4(),
      user: conversation.user._id,
      progressType: 'CONVERSATION',
      referenceId: conversation._id,
      status: 'COMPLETED',
      progressPercentage: 100,
      xpEarned,
      completedAt: new Date()
    });

    const duration = Math.round((conversation.endedAt - conversation.startedAt) / 60000) || 5;
    try {
      if (analyticsService.updateDailyStatistics) {
        await analyticsService.updateDailyStatistics(conversation.user._id, 'CONVERSATION', xpEarned, duration);
      }
    } catch (anError) {
      console.error('Analytics update failed:', anError.message);
    }

    res.json(conversation);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getUserConversations = async (req, res) => {
  try {
    const conversations = await Conversation.find({ user: req.params.userId }).sort({ createdAt: -1 });
    res.json(conversations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getConversationMessages = async (req, res) => {
  try {
    const { conversationId } = req.params;

    let conversation = null;
    if (mongoose.Types.ObjectId.isValid(conversationId)) {
      conversation = await Conversation.findById(conversationId);
    }
    if (!conversation) {
      conversation = await Conversation.findOne({ conversationId });
    }

    if (!conversation) {
      return res.status(404).json({ message: 'Conversation not found' });
    }

    const messages = await ConversationMessage.find({ conversation: conversation._id }).sort({ sentAt: 1 });
    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
