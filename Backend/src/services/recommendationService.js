import Lesson from '../models/Lesson.js';
import Game from '../models/Game.js';
import LearningPath from '../models/LearningPath.js';
import UserProgress from '../models/UserProgress.js';
import User from '../models/User.js';
import Exam from '../models/Exam.js';
import LevelAssessment from '../models/LevelAssessment.js';
import { v4 as uuidv4 } from 'uuid';

export const generateLearningPath = async (userId) => {
  let user = await User.findById(userId).catch(() => null);
  let dbUserId = userId;
  if (!user && !mongoose.Types.ObjectId.isValid(userId)) {
      user = await User.findOne({ userId });
      if (user) dbUserId = user._id;
  }
  if (!user) throw new Error('User not found');

  const userLevel = user.currentLevel || 0;
  const availableLessons = await Lesson.find({ level: userLevel, isActive: true });
  const completedProgress = await UserProgress.find({ user: dbUserId, status: 'COMPLETED', progressType: 'LESSON' });
  const completedLessonIds = new Set(completedProgress.map(p => p.referenceId));

  const recommendedLessons = availableLessons
    .filter(lesson => !completedLessonIds.has(lesson._id.toString()))
    .sort((a, b) => (a.lessonType || '').localeCompare(b.lessonType || '') || (a.difficultyLevel || '').localeCompare(b.difficultyLevel || ''))
    .slice(0, 20);

  const existingPaths = await LearningPath.find({ user: dbUserId }).sort({ recommendedOrder: 1 }).populate('lesson').populate('exam');
  if (existingPaths.length > 0) return existingPaths;

  const paths = [];
  let order = 1;

  const target = user.levelTarget;
  let milestoneExams = await Exam.find({ level: userLevel, target, isActive: true });
  if (milestoneExams.length === 0) {
    milestoneExams = await Exam.find({ level: userLevel, isActive: true });
  }

  let lessonCount = 0;
  for (const lesson of recommendedLessons) {
    paths.push({
      pathId: uuidv4(),
      user: dbUserId,
      lesson: lesson._id,
      status: 'PENDING',
      progressPercentage: 0,
      recommendedOrder: order++,
      createdAt: new Date()
    });
    lessonCount++;

    if (lessonCount % 4 === 0 && milestoneExams.length > 0) {
      const exam = milestoneExams[(Math.floor(lessonCount / 4) - 1) % milestoneExams.length];
      paths.push({
        pathId: uuidv4(),
        user: dbUserId,
        exam: exam._id,
        status: 'PENDING',
        progressPercentage: 0,
        recommendedOrder: order++,
        createdAt: new Date()
      });
    }
  }

  if (paths.length > 0) {
    await LearningPath.insertMany(paths);
  }

  return await LearningPath.find({ user: dbUserId }).sort({ recommendedOrder: 1 }).populate('lesson').populate('exam');
};

export const recommendLessonsForWeakAreas = async (userId) => {
  let user = await User.findById(userId).catch(() => null);
  let dbUserId = userId;
  if (!user && !mongoose.Types.ObjectId.isValid(userId)) {
      user = await User.findOne({ userId });
      if (user) dbUserId = user._id;
  }
  if (!user) throw new Error('User not found');

  const latestAssessment = await LevelAssessment.findOne({ user: dbUserId }).sort({ completedAt: -1 });
  if (!latestAssessment) {
    return await Lesson.find({ level: user.currentLevel || 0, isActive: true }).limit(5);
  }

  const skills = [
    { name: 'LISTENING', score: latestAssessment.listeningScore || 0 },
    { name: 'READING', score: latestAssessment.readingScore || 0 },
    { name: 'WRITING', score: latestAssessment.writingScore || 0 },
    { name: 'SPEAKING', score: latestAssessment.speakingScore || 0 },
    { name: 'GRAMMAR', score: latestAssessment.grammarScore || 0 },
    { name: 'VOCABULARY', score: latestAssessment.vocabularyScore || 0 }
  ];

  const weakestSkill = skills.sort((a, b) => a.score - b.score)[0].name;
  return await Lesson.find({ level: latestAssessment.overallLevel || 0, lessonType: weakestSkill, isActive: true }).limit(5);
};

export const recommendGames = async (userId) => {
  let user = await User.findById(userId).catch(() => null);
  if (!user && !mongoose.Types.ObjectId.isValid(userId)) {
      user = await User.findOne({ userId });
  }
  if (!user) throw new Error('User not found');
  return await Game.find({ level: user.currentLevel || 0, isActive: true }).limit(10);
};
