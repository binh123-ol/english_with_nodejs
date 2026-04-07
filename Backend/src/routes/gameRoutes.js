import express from 'express';
import { 
  getAllGames, 
  getGameById, 
  startGame, 
  completeGame, 
  getGameContent, 
  createGame, 
  setGameContent,
  getGameSessionsByUser,
  addWordPair,
  updateWordPair,
  deleteWordPair,
  addFlashcard,
  updateFlashcard,
  deleteFlashcard,
  addQuizQuestion,
  updateQuizQuestion,
  deleteQuizQuestion,
  addSpellingWord,
  updateSpellingWord,
  deleteSpellingWord,
  addPuzzle,
  updatePuzzle,
  deletePuzzle
} from '../controllers/gameController.js';
import { protect, adminOnly } from '../middlewares/authMiddleware.js';

const router = express.Router();

// Static routes BEFORE dynamic /:id to avoid Express misrouting
router.get('/', protect, getAllGames);
router.get('/users/:userId/sessions', protect, getGameSessionsByUser);

// Content item routes (static prefix like /word-pairs, /flashcards, etc.)
router.put('/word-pairs/:pairId', protect, adminOnly, updateWordPair);
router.delete('/word-pairs/:pairId', protect, adminOnly, deleteWordPair);

router.put('/flashcards/:cardId', protect, adminOnly, updateFlashcard);
router.delete('/flashcards/:cardId', protect, adminOnly, deleteFlashcard);

router.put('/quiz-questions/:questionId', protect, adminOnly, updateQuizQuestion);
router.delete('/quiz-questions/:questionId', protect, adminOnly, deleteQuizQuestion);

router.put('/spelling-words/:wordId', protect, adminOnly, updateSpellingWord);
router.delete('/spelling-words/:wordId', protect, adminOnly, deleteSpellingWord);

router.put('/puzzles/:puzzleId', protect, adminOnly, updatePuzzle);
router.delete('/puzzles/:puzzleId', protect, adminOnly, deletePuzzle);

router.post('/users/:userId/start/:gameId', protect, startGame);
router.post('/sessions/:sessionId/complete', protect, completeGame);

// Dynamic routes AFTER static ones
router.get('/:id', protect, getGameById);
router.get('/:gameId/content', protect, getGameContent);

// Admin-only routes
router.post('/', protect, adminOnly, createGame);
router.post('/:gameId/content', protect, adminOnly, setGameContent);
router.post('/:gameId/word-pairs', protect, adminOnly, addWordPair);
router.post('/:gameId/flashcards', protect, adminOnly, addFlashcard);
router.post('/:gameId/quiz-questions', protect, adminOnly, addQuizQuestion);
router.post('/:gameId/spelling-words', protect, adminOnly, addSpellingWord);
router.post('/:gameId/puzzles', protect, adminOnly, addPuzzle);

export default router;
