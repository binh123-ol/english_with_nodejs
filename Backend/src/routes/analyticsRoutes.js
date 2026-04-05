import express from 'express';
import { getUserStatistics, getProgressReport } from '../controllers/analyticsController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.get('/users/:userId/statistics', protect, getUserStatistics);
router.get('/users/:userId/report', protect, getProgressReport);

export default router;
