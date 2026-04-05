import mongoose from 'mongoose';

const { Schema } = mongoose;

const learningPathSchema = new Schema({
  pathId: { type: String, unique: true, sparse: true },
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  lesson: { type: Schema.Types.ObjectId, ref: 'Lesson' },
  exam: { type: Schema.Types.ObjectId, ref: 'Exam' },
  status: { type: String, required: true }, // PENDING, IN_PROGRESS, COMPLETED, SKIPPED
  progressPercentage: { type: Number, default: 0 },
  startedAt: { type: Date },
  completedAt: { type: Date },
  recommendedOrder: { type: Number },
}, {
  timestamps: true,
  collection: 'learning_paths'
});

const LearningPath = mongoose.model('LearningPath', learningPathSchema);
export default LearningPath;
