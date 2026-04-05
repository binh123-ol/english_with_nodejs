import * as analyticsService from '../services/analyticsService.js';

export const getUserStatistics = async (req, res) => {
  try {
    const { userId } = req.params;
    const stats = await analyticsService.getUserStatistics(userId);
    res.json(stats);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getProgressReport = async (req, res) => {
  try {
    const { userId } = req.params;
    const statistics = await analyticsService.getUserStatistics(userId);
    res.json({
      userId,
      statistics,
      generatedAt: new Date()
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
