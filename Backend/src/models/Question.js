import mongoose from 'mongoose';

const { Schema } = mongoose;

const questionSchema = new Schema({
  questionId: { type: String, unique: true, sparse: true },
  section: { type: Schema.Types.ObjectId, ref: 'Section', required: true },
  questionType: { type: String, required: true }, // MULTIPLE_CHOICE, FILL_IN_BLANK
  skillType: { type: String }, // LISTENING, READING, etc.
  textContent: { type: String, required: true },
  audioUrl: { type: String }, // For LISTENING
  readingPassage: { type: String }, // For READING
  scorePoints: { type: Number, required: true, default: 0 },
  correctAnswerText: { type: String },
  difficultyLevel: { type: String }, // EASY, MEDIUM, HARD
  level: { type: Number }, // 0-5
}, {
  timestamps: true,
  collection: 'questions'
});

const Question = mongoose.model('Question', questionSchema);
export default Question;
