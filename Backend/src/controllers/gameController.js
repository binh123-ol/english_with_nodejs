import Game from '../models/Game.js';
import GameSession from '../models/GameSession.js';
import GameContent from '../models/GameContent.js';
import User from '../models/User.js';
import { v4 as uuidv4 } from 'uuid';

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
    const game = await Game.findById(req.params.id);
    if (!game) return res.status(404).json({ message: 'Game not found' });
    res.json(game);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const startGame = async (req, res) => {
  try {
    const { userId, gameId } = req.params;
    const session = await GameSession.create({
      gameSessionId: uuidv4(),
      user: userId,
      game: gameId,
      startedAt: Date.now()
    });
    res.status(201).json(session);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const completeGame = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const { score } = req.body;

    const session = await GameSession.findById(sessionId).populate('game');
    if (!session) return res.status(404).json({ message: 'Session not found' });

    session.score = score;
    session.completed = true;
    session.completedAt = Date.now();
    
    // Simple XP calculation based on game's xpReward and score
    session.xpEarned = Math.round((session.game.xpReward || 5) * (score / 100));

    await session.save();

    // Update user's total XP
    await User.findByIdAndUpdate(session.user, { $inc: { totalXP: session.xpEarned } });

    res.json(session);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const getGameContent = async (req, res) => {
  try {
    const { gameId } = req.params;
    const content = await GameContent.findOne({ game: gameId });
    if (!content) return res.json([]); // Return empty list to match Java's fallback behavior
    res.json(content.content);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getGameSessionsByUser = async (req, res) => {
  try {
    const { userId } = req.params;
    // Assuming 'user' is the ref to the User model in GameSession
    const sessions = await GameSession.find({ user: userId }).populate('game').sort({ startedAt: -1 });
    res.json(sessions);
  } catch (error) {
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
    
    const gameContent = await GameContent.findOneAndUpdate(
      { game: gameId },
      { gameId, gameType, content },
      { upsert: true, new: true }
    );
    res.json(gameContent);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
