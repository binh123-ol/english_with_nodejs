import mongoose from 'mongoose';

const { Schema } = mongoose;

const assessmentAnswerSchema = new Schema({
  answerId: { type: String, unique: true, sparse: true },
  assessment: { type: Schema.Types.ObjectId, ref: 'LevelAssessment', required: true },
  question: { type: Schema.Types.ObjectId, ref: 'AssessmentQuestion', required: true },
  selectedOptionId: { type: String }, // MongoDB ObjectId or original string ID
  textResponse: { type: String },
  audioFileUrl: { type: String }, // For SPEAKING
  recognizedText: { type: String },
  aiFeedback: { type: String },
  isCorrect: { type: Boolean },
  scoreEarned: { type: Number, default: 0 },
  answeredAt: { type: Date },
}, {
  timestamps: true,
  collection: 'assessment_answers'
});

const AssessmentAnswer = mongoose.model('AssessmentAnswer', assessmentAnswerSchema);
export default AssessmentAnswer;
