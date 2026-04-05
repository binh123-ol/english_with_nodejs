import mongoose from 'mongoose';

const { Schema } = mongoose;

const writingEvaluationSchema = new Schema({
  evaluationId: { type: String, unique: true, sparse: true },
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  content: { type: String, required: true },
  topic: { type: String },
  level: { type: String },
  score: { type: Number },
  feedback: { type: String },
  analysisJson: { type: String }, // Raw AI response
}, {
  timestamps: true,
  collection: 'writing_evaluations'
});

const WritingEvaluation = mongoose.model('WritingEvaluation', writingEvaluationSchema);
export default WritingEvaluation;
