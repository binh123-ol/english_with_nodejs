import WritingEvaluation from '../models/WritingEvaluation.js';
import User from '../models/User.js';
import * as aiService from '../services/aiService.js';
import { v4 as uuidv4 } from 'uuid';

export const grammarCheck = async (req, res) => {
  try {
    const { text } = req.body;
    let errors = [];
    try {
      errors = await aiService.checkGrammar(text);
    } catch (e) {
      console.warn('Grammar check fallback triggered');
    }
    res.json({
      errors,
      errorCount: errors.length,
      text
    });
  } catch (error) {
    res.status(500).json({ message: 'Grammar check failed', error: error.message });
  }
};

export const spellingCheck = async (req, res) => {
  try {
    const { text } = req.body;
    let errors = [];
    try {
      errors = await aiService.checkSpelling(text);
    } catch (e) {
      console.warn('Spelling check fallback triggered');
    }
    res.json({
      errors,
      errorCount: errors.length,
      text
    });
  } catch (error) {
    res.status(500).json({ message: 'Spelling check failed', error: error.message });
  }
};

export const chatWithAI = async (req, res) => {
  try {
    const { message, systemPrompt } = req.body;
    const systemPromptFinal = systemPrompt || "You are an English tutor helping students practice speaking. Be friendly, encouraging, and keep your responses concise (2-3 sentences max).";
    const prompt = `${systemPromptFinal}\n\nUser: ${message}\n\nAssistant:`;
    
    let response = "I'm sorry, I encountered a temporary connection issue. Could you please try again in a few seconds?";
    try {
      response = await aiService.callGemini(prompt);
    } catch (aiError) {
      console.error('AI Chat Error (Fallback used):', aiError.message);
    }
    res.json({ response });
  } catch (error) {
    res.status(500).json({ message: 'AI Chat failed', error: error.message });
  }
};

export const evaluateWriting = async (req, res) => {
  try {
    // Determine the user: either from the query (if provided by admin) or from the authenticated token
    const userId = req.query.userId && req.query.userId !== 'undefined' ? req.query.userId : req.user._id;
    const { text } = req.body;

    const evaluationJson = await aiService.evaluateWriting("General writing practice", text);
    let result;
    try {
      result = JSON.parse(evaluationJson);
    } catch (parseError) {
      console.error('Failed to parse Gemini evaluation JSON:', evaluationJson);
      return res.status(500).json({ message: 'AI returned invalid data format. Please try again.', error: 'Invalid JSON from AI' });
    }

    // Save to database
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    result.evaluationId = uuidv4();

    try {
      await WritingEvaluation.create({
        evaluationId: result.evaluationId,
        user: user._id,
        content: text || 'N/A',
        topic: result.topic || 'Không xác định',
        level: result.level || 'A1',
        score: typeof result.score === 'number' ? result.score : parseFloat(result.score) || 0,
        feedback: result.feedback || 'Không có nhận xét.',
        analysisJson: evaluationJson
      });
    } catch (dbError) {
      console.error('Database save error in evaluateWriting (ignored so user gets result):', dbError.message);
    }
    
    return res.json(result);
  } catch (error) {
    console.error("Evaluate Writing Error:", error.message);
    if (error.response && error.response.status === 429 || error.message.includes('429')) {
      return res.status(429).json({ 
        message: 'Hệ thống AI đang quá tải (vượt quá giới hạn request). Vui lòng chờ 1-2 phút rồi thử lại nhé!',
        error: 'Rate Limit Exceeded' 
      });
    }
    return res.status(500).json({ message: 'AI processing failed', error: error.message, details: error.response?.data || error.toString() });
  }
};

export const getWritingHistory = async (req, res) => {
  try {
    const { userId } = req.params;
    const history = await WritingEvaluation.find({ user: userId }).sort({ createdAt: -1 });
    res.json(history);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to fetch writing history', error: error.message });
  }
};
