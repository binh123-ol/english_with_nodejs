import Game from '../models/Game.js';
import GameSession from '../models/GameSession.js';
import GameContent from '../models/GameContent.js';
import User from '../models/User.js';
import { v4 as uuidv4 } from 'uuid';
import mongoose from 'mongoose';

const getActualId = async (model, id, idField = 'gameId') => {
  if (mongoose.Types.ObjectId.isValid(id)) return id;
  const doc = await model.findOne({ [idField]: id });
  return doc ? doc._id : null;
};

export const getAllGames = async (req, res) => {
  try {
    const games = await Game.find({ isActive: true });
    res.json(games);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getGameById = async (req, res) => {
  try {
    const { id } = req.params;
    let game;
    if (mongoose.Types.ObjectId.isValid(id)) {
      game = await Game.findById(id);
    } else {
      game = await Game.findOne({ gameId: id });
    }
    
    if (!game) return res.status(404).json({ message: 'Game not found' });
    res.json(game);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const startGame = async (req, res) => {
  try {
    const { userId, gameId } = req.params;
    
    const actualUserId = await getActualId(User, userId, 'userId');
    const actualGameId = await getActualId(Game, gameId, 'gameId');
    
    if (!actualUserId) return res.status(404).json({ message: 'User not found' });
    if (!actualGameId) return res.status(404).json({ message: 'Game not found' });

    const session = await GameSession.create({
      gameSessionId: uuidv4(),
      user: actualUserId,
      game: actualGameId,
      startedAt: Date.now()
    });
    res.status(201).json(session);
  } catch (error) {
    console.error('Error starting game session:', error);
    res.status(400).json({ message: error.message });
  }
};

export const completeGame = async (req, res) => {
  try {
    const { sessionId } = req.params;
    
    // Extract score safely
    let score = 0;
    if (req.query.score !== undefined) {
      score = parseFloat(req.query.score);
    } else if (req.body && req.body.score !== undefined) {
      score = parseFloat(req.body.score);
    }

    if (isNaN(score)) score = 0;

    // Resolve session by UUID or ObjectId
    let session;
    if (mongoose.Types.ObjectId.isValid(sessionId)) {
      session = await GameSession.findById(sessionId).populate('game');
    } else {
      session = await GameSession.findOne({ gameSessionId: sessionId }).populate('game');
    }

    if (!session) {
      console.warn(`[GameController] Session not found: ${sessionId}`);
      return res.status(404).json({ message: 'Session not found' });
    }

    session.score = score;
    session.completed = true;
    session.completedAt = new Date();
    
    // Calculate XP reward safely
    const baseXP = (session.game && session.game.xpReward) ? session.game.xpReward : 5;
    const xpEarned = Math.round(baseXP * (score / 100)) || 0;
    session.xpEarned = xpEarned;

    await session.save();

    // Update user's total XP safely
    if (session.user) {
      await User.findByIdAndUpdate(session.user, { $inc: { totalXP: xpEarned } })
        .catch(err => console.error(`[GameController] Failed to update user XP: ${err.message}`));
    }

    res.json(session);
  } catch (error) {
    console.error('[GameController] Error in completeGame:', error);
    res.status(400).json({ message: error.message });
  }
};



export const getGameContent = async (req, res) => {
  try {
    const { gameId } = req.params;
    const actualGameId = await getActualId(Game, gameId, 'gameId');
    if (!actualGameId) return res.status(404).json({ message: 'Game not found' });

    const content = await GameContent.findOne({ game: actualGameId });
    if (!content) return res.json([]); // Return empty list for UI
    res.json(content.content);
  } catch (error) {
    console.error('Error fetching game content:', error);
    res.status(500).json({ message: error.message });
  }
};

export const getGameSessionsByUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const actualUserId = await getActualId(User, userId, 'userId');
    if (!actualUserId) return res.status(404).json({ message: 'User not found' });

    const sessions = await GameSession.find({ user: actualUserId }).populate('game').sort({ startedAt: -1 });
    res.json(sessions);
  } catch (error) {
    console.error('Error fetching user game sessions:', error);
    res.status(500).json({ message: error.message });
  }
};

// Admin operations
export const createGame = async (req, res) => {
  try {
    const game = await Game.create({ ...req.body, gameId: uuidv4() });
    res.status(201).json(game);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const setGameContent = async (req, res) => {
  try {
    const { gameId } = req.params;
    const { gameType, content } = req.body;
    
    const actualGameId = await getActualId(Game, gameId, 'gameId');
    if (!actualGameId) return res.status(404).json({ message: 'Game not found' });

    const gameContent = await GameContent.findOneAndUpdate(
      { game: actualGameId },
      { gameType, content },
      { upsert: true, new: true }
    );
    res.json(gameContent);
  } catch (error) {
    console.error('Error setting game content:', error);
    res.status(400).json({ message: error.message });
  }
};

// Word Match Content Operations
export const addWordPair = async (req, res) => {
  try {
    const { gameId } = req.params;
    const pair = { ...req.body, pairId: uuidv4() };
    
    const actualGameId = await getActualId(Game, gameId, 'gameId');
    if (!actualGameId) return res.status(404).json({ message: 'Game not found' });

    let gameContent = await GameContent.findOne({ game: actualGameId });
    if (!gameContent) {
      gameContent = new GameContent({
        game: actualGameId,
        gameType: 'WORD_MATCH',
        content: []
      });
    }

    if (!Array.isArray(gameContent.content)) {
      gameContent.content = [];
    }

    gameContent.content.push(pair);
    gameContent.markModified('content');
    await gameContent.save();
    res.status(201).json(pair);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const updateWordPair = async (req, res) => {
  try {
    const { pairId } = req.params;
    const updateData = req.body;

    const gameContent = await GameContent.findOne({ 'content.pairId': pairId });
    if (!gameContent) return res.status(404).json({ message: 'Word pair not found' });

    const pairIndex = gameContent.content.findIndex(p => p.pairId === pairId);
    if (pairIndex === -1) return res.status(404).json({ message: 'Word pair not found in content' });

    gameContent.content[pairIndex] = { ...gameContent.content[pairIndex], ...updateData };
    gameContent.markModified('content');
    await gameContent.save();

    res.json(gameContent.content[pairIndex]);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteWordPair = async (req, res) => {
  try {
    const { pairId } = req.params;

    const gameContent = await GameContent.findOne({ 'content.pairId': pairId });
    if (!gameContent) return res.status(404).json({ message: 'Word pair not found' });

    gameContent.content = gameContent.content.filter(p => p.pairId !== pairId);
    gameContent.markModified('content');
    await gameContent.save();

    res.json({ message: 'Word pair deleted successfully' });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Flashcard Content Operations
export const addFlashcard = async (req, res) => {
  try {
    const { gameId } = req.params;
    const card = { ...req.body, cardId: uuidv4() };
    
    const actualGameId = await getActualId(Game, gameId, 'gameId');
    if (!actualGameId) return res.status(404).json({ message: 'Game not found' });

    let gameContent = await GameContent.findOne({ game: actualGameId });
    if (!gameContent) {
      gameContent = new GameContent({
        game: actualGameId,
        gameType: 'FLASHCARD',
        content: []
      });
    }

    if (!Array.isArray(gameContent.content)) {
      gameContent.content = [];
    }

    gameContent.content.push(card);
    gameContent.markModified('content');
    await gameContent.save();
    res.status(201).json(card);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const updateFlashcard = async (req, res) => {
  try {
    const { cardId } = req.params;
    const updateData = req.body;

    const gameContent = await GameContent.findOne({ 'content.cardId': cardId });
    if (!gameContent) return res.status(404).json({ message: 'Flashcard not found' });

    const cardIndex = gameContent.content.findIndex(c => c.cardId === cardId);
    if (cardIndex === -1) return res.status(404).json({ message: 'Flashcard not found in content' });

    gameContent.content[cardIndex] = { ...gameContent.content[cardIndex], ...updateData };
    gameContent.markModified('content');
    await gameContent.save();

    res.json(gameContent.content[cardIndex]);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteFlashcard = async (req, res) => {
  try {
    const { cardId } = req.params;

    const gameContent = await GameContent.findOne({ 'content.cardId': cardId });
    if (!gameContent) return res.status(404).json({ message: 'Flashcard not found' });

    gameContent.content = gameContent.content.filter(c => c.cardId !== cardId);
    gameContent.markModified('content');
    await gameContent.save();

    res.json({ message: 'Flashcard deleted successfully' });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Quiz Content Operations
export const addQuizQuestion = async (req, res) => {
  try {
    const { gameId } = req.params;
    const question = { ...req.body, questionId: uuidv4() };
    const actualGameId = await getActualId(Game, gameId, 'gameId');
    if (!actualGameId) return res.status(404).json({ message: 'Game not found' });
    let gameContent = await GameContent.findOne({ game: actualGameId });
    if (!gameContent) {
      gameContent = new GameContent({ game: actualGameId, gameType: 'QUIZ', content: [] });
    }
    if (!Array.isArray(gameContent.content)) gameContent.content = [];
    gameContent.content.push(question);
    gameContent.markModified('content');
    await gameContent.save();
    res.status(201).json(question);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const updateQuizQuestion = async (req, res) => {
  try {
    const { questionId } = req.params;
    const gameContent = await GameContent.findOne({ 'content.questionId': questionId });
    if (!gameContent) return res.status(404).json({ message: 'Question not found' });
    const index = gameContent.content.findIndex(q => q.questionId === questionId);
    gameContent.content[index] = { ...gameContent.content[index], ...req.body };
    gameContent.markModified('content');
    await gameContent.save();
    res.json(gameContent.content[index]);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteQuizQuestion = async (req, res) => {
  try {
    const { questionId } = req.params;
    const gameContent = await GameContent.findOne({ 'content.questionId': questionId });
    if (!gameContent) return res.status(404).json({ message: 'Question not found' });
    gameContent.content = gameContent.content.filter(q => q.questionId !== questionId);
    gameContent.markModified('content');
    await gameContent.save();
    res.json({ message: 'Question deleted' });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Spelling Content Operations
export const addSpellingWord = async (req, res) => {
  try {
    const { gameId } = req.params;
    const word = { ...req.body, wordId: uuidv4() };
    const actualGameId = await getActualId(Game, gameId, 'gameId');
    if (!actualGameId) return res.status(404).json({ message: 'Game not found' });
    let gameContent = await GameContent.findOne({ game: actualGameId });
    if (!gameContent) {
      gameContent = new GameContent({ game: actualGameId, gameType: 'SPELLING', content: [] });
    }
    if (!Array.isArray(gameContent.content)) gameContent.content = [];
    gameContent.content.push(word);
    gameContent.markModified('content');
    await gameContent.save();
    res.status(201).json(word);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const updateSpellingWord = async (req, res) => {
  try {
    const { wordId } = req.params;
    const gameContent = await GameContent.findOne({ 'content.wordId': wordId });
    if (!gameContent) return res.status(404).json({ message: 'Word not found' });
    const index = gameContent.content.findIndex(w => w.wordId === wordId);
    gameContent.content[index] = { ...gameContent.content[index], ...req.body };
    gameContent.markModified('content');
    await gameContent.save();
    res.json(gameContent.content[index]);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteSpellingWord = async (req, res) => {
  try {
    const { wordId } = req.params;
    const gameContent = await GameContent.findOne({ 'content.wordId': wordId });
    if (!gameContent) return res.status(404).json({ message: 'Word not found' });
    gameContent.content = gameContent.content.filter(w => w.wordId !== wordId);
    gameContent.markModified('content');
    await gameContent.save();
    res.json({ message: 'Word deleted' });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Puzzle Content Operations
export const addPuzzle = async (req, res) => {
  try {
    const { gameId } = req.params;
    const puzzle = { ...req.body, puzzleId: uuidv4() };
    const actualGameId = await getActualId(Game, gameId, 'gameId');
    if (!actualGameId) return res.status(404).json({ message: 'Game not found' });
    let gameContent = await GameContent.findOne({ game: actualGameId });
    if (!gameContent) {
      gameContent = new GameContent({ game: actualGameId, gameType: 'PUZZLE', content: [] });
    }
    if (!Array.isArray(gameContent.content)) gameContent.content = [];
    gameContent.content.push(puzzle);
    gameContent.markModified('content');
    await gameContent.save();
    res.status(201).json(puzzle);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const updatePuzzle = async (req, res) => {
  try {
    const { puzzleId } = req.params;
    const gameContent = await GameContent.findOne({ 'content.puzzleId': puzzleId });
    if (!gameContent) return res.status(404).json({ message: 'Puzzle not found' });
    const index = gameContent.content.findIndex(p => p.puzzleId === puzzleId);
    gameContent.content[index] = { ...gameContent.content[index], ...req.body };
    gameContent.markModified('content');
    await gameContent.save();
    res.json(gameContent.content[index]);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const deletePuzzle = async (req, res) => {
  try {
    const { puzzleId } = req.params;
    const gameContent = await GameContent.findOne({ 'content.puzzleId': puzzleId });
    if (!gameContent) return res.status(404).json({ message: 'Puzzle not found' });
    gameContent.content = gameContent.content.filter(p => p.puzzleId !== puzzleId);
    gameContent.markModified('content');
    await gameContent.save();
    res.json({ message: 'Puzzle deleted' });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
