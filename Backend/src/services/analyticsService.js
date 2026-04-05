import LearningStatistic from '../models/LearningStatistic.js';
import UserProgress from '../models/UserProgress.js';
import User from '../models/User.js';
import { v4 as uuidv4 } from 'uuid';
import mongoose from 'mongoose';

export const getOrCreateTodayStatistic = async (userId) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  let dbUserId = userId;
  if (!mongoose.Types.ObjectId.isValid(userId)) {
      const userObj = await User.findOne({ userId });
      if (userObj) dbUserId = userObj._id;
  }

  let statistic = await LearningStatistic.findOne({
    user: dbUserId,
    statDate: { $gte: today, $lt: new Date(today.getTime() + 24 * 60 * 60 * 1000) }
  });

  if (!statistic) {
    statistic = await LearningStatistic.create({
      statisticId: uuidv4(),
      user: dbUserId,
      statDate: today,
    });
  }

  return statistic;
};

export const updateDailyStatistics = async (userId, activityType, xpEarned, timeMinutes) => {
  let user = await User.findById(userId).catch(() => null);
  if (!user && !mongoose.Types.ObjectId.isValid(userId)) {
      user = await User.findOne({ userId });
  }
  if (!user) throw new Error('User not found');

  const todayStat = await getOrCreateTodayStatistic(userId);

  switch (activityType) {
    case 'LESSON': todayStat.lessonsCompleted += 1; break;
    case 'GAME': todayStat.gamesCompleted += 1; break;
    case 'CONVERSATION': todayStat.conversationsCompleted += 1; break;
    case 'EXAM': todayStat.examsCompleted += 1; break;
  }

  todayStat.xpEarned += (xpEarned || 0);
  todayStat.totalTimeMinutes += (timeMinutes || 0);
  await todayStat.save();

  // Update user total XP and streak
  user.totalXP = (user.totalXP || 0) + (xpEarned || 0);
  
  const now = new Date();
  const lastActivity = user.lastActivityDate;
  
  if (!lastActivity || new Date(lastActivity).toDateString() !== now.toDateString()) {
    const yesterday = new Date();
    yesterday.setDate(now.getDate() - 1);
    
    if (lastActivity && new Date(lastActivity).toDateString() === yesterday.toDateString()) {
      user.learningStreak += 1;
    } else {
      user.learningStreak = 1;
    }
    user.lastActivityDate = now;
  }
  
  await user.save();
  return todayStat;
};

export const getUserStatistics = async (userId) => {
  let user = await User.findById(userId).catch(() => null);
  let dbUserId = userId;
  if (!user && !mongoose.Types.ObjectId.isValid(userId)) {
      user = await User.findOne({ userId });
      if (user) dbUserId = user._id;
  }
  
  if(!user) return null; // or throw depending on how the controller handles it.

  const today = await getOrCreateTodayStatistic(dbUserId);
  
  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);
  const weeklyStats = await LearningStatistic.find({ user: dbUserId, statDate: { $gte: weekAgo } });

  const monthAgo = new Date();
  monthAgo.setDate(monthAgo.getDate() - 30);
  const monthlyStats = await LearningStatistic.find({ user: dbUserId, statDate: { $gte: monthAgo } });

  const allProgress = await UserProgress.find({ user: dbUserId });
  const completedProgress = allProgress.filter(p => p.status === 'COMPLETED');

  const calculateStats = (stats) => ({
    lessonsCompleted: stats.reduce((acc, s) => acc + (s.lessonsCompleted || 0), 0),
    gamesCompleted: stats.reduce((acc, s) => acc + (s.gamesCompleted || 0), 0),
    conversationsCompleted: stats.reduce((acc, s) => acc + (s.conversationsCompleted || 0), 0),
    examsCompleted: stats.reduce((acc, s) => acc + (s.examsCompleted || 0), 0),
    totalTimeMinutes: stats.reduce((acc, s) => acc + (s.totalTimeMinutes || 0), 0),
    totalXP: stats.reduce((acc, s) => acc + (s.xpEarned || 0), 0),
    averageTimePerDay: stats.length ? Math.round(stats.reduce((acc, s) => acc + (s.totalTimeMinutes || 0), 0) / stats.length) : 0
  });

  return {
    today,
    weekly: calculateStats(weeklyStats),
    monthly: calculateStats(monthlyStats),
    overall: {
      totalActivities: allProgress.length,
      completedActivities: completedProgress.length,
      completionRate: allProgress.length ? (completedProgress.length / allProgress.length) * 100 : 0,
      totalXP: user.totalXP || 0,
      learningStreak: user.learningStreak || 0,
      currentLevel: user.currentLevel || 0,
      levelTarget: user.levelTarget || 0
    }
  };
};
