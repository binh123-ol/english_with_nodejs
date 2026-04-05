import express from 'express';
import { 
  getAllGames, 
  getGameById, 
  startGame, 
  completeGame, 
  getGameContent, 
  createGame, 
  setGameContent,
  getGameSessionsByUser
} from '../controllers/gameController.js';
import { protect, adminOnly } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.get('/', protect, getAllGames);
router.get('/:id', protect, getGameById);
router.get('/:gameId/content', protect, getGameContent);
router.get('/users/:userId/sessions', protect, getGameSessionsByUser);

router.post('/users/:userId/start/:gameId', protect, startGame);
router.post('/sessions/:sessionId/complete', protect, completeGame);

// Admin-only routes
router.post('/', protect, adminOnly, createGame);
router.post('/:gameId/content', protect, adminOnly, setGameContent);

export default router;
