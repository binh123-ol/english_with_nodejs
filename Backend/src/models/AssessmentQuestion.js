import mongoose from 'mongoose';

const { Schema } = mongoose;

const assessmentOptionSchema = new Schema({
  optionText: { type: String, required: true },
  isCorrect: { type: Boolean, default: false },
  explanation: { type: String },
});

const assessmentQuestionSchema = new Schema({
  questionId: { type: String, unique: true, sparse: true },
  skillType: { type: String, required: true }, // LISTENING, READING, WRITING, SPEAKING, GRAMMAR, VOCABULARY
  questionType: { type: String, required: true }, // MULTIPLE_CHOICE, FILL_BLANK, TRUE_FALSE, TEXT_INPUT
  textContent: { type: String, required: true },
  audioFileUrl: { type: String }, // For LISTENING
  readingPassage: { type: String }, // For READING
  scorePoints: { type: Number, required: true },
  correctAnswerText: { type: String },
  difficultyLevel: { type: String },
  orderIndex: { type: Number },
  options: [assessmentOptionSchema], // Embedded options
}, {
  timestamps: true,
  collection: 'assessment_questions'
});

const AssessmentQuestion = mongoose.model('AssessmentQuestion', assessmentQuestionSchema);
export default AssessmentQuestion;
