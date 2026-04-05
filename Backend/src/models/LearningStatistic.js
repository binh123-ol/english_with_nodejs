import mongoose from 'mongoose';

const { Schema } = mongoose;

const learningStatisticSchema = new Schema({
  statisticId: { type: String, unique: true, sparse: true },
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  statDate: { type: Date, required: true },
  lessonsCompleted: { type: Number, default: 0 },
  gamesCompleted: { type: Number, default: 0 },
  conversationsCompleted: { type: Number, default: 0 },
  examsCompleted: { type: Number, default: 0 },
  totalTimeMinutes: { type: Number, default: 0 },
  xpEarned: { type: Number, default: 0 },
  streakDays: { type: Number, default: 0 },
}, {
  timestamps: true,
  collection: 'learning_statistics'
});

const LearningStatistic = mongoose.model('LearningStatistic', learningStatisticSchema);
export default LearningStatistic;
