import mongoose from 'mongoose';

const { Schema } = mongoose;

const levelAssessmentSchema = new Schema({
  assessmentId: { type: String, unique: true, sparse: true },
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  listeningScore: { type: Number },
  readingScore: { type: Number },
  writingScore: { type: Number },
  speakingScore: { type: Number },
  grammarScore: { type: Number },
  vocabularyScore: { type: Number },
  overallLevel: { type: Number }, // 0-5
  overallScore: { type: Number },
  completedAt: { type: Date },
}, {
  timestamps: true,
  collection: 'level_assessments'
});

const LevelAssessment = mongoose.model('LevelAssessment', levelAssessmentSchema);
export default LevelAssessment;
