import mongoose from 'mongoose';

const { Schema } = mongoose;

const userProgressSchema = new Schema({
  progressId: { type: String, unique: true, sparse: true },
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  lesson: { type: Schema.Types.ObjectId, ref: 'Lesson' },
  progressType: { type: String, required: true }, // LESSON, GAME, CONVERSATION, ASSESSMENT
  referenceId: { type: String }, // ID of lesson, game, etc.
  progressPercentage: { type: Number, default: 0 },
  accuracyPercentage: { type: Number },
  status: { type: String, required: true }, // NOT_STARTED, IN_PROGRESS, COMPLETED
  xpEarned: { type: Number, default: 0 },
  lastAccessedAt: { type: Date },
  completedAt: { type: Date },
}, {
  timestamps: true,
  collection: 'user_progress'
});

const UserProgress = mongoose.model('UserProgress', userProgressSchema);
export default UserProgress;
