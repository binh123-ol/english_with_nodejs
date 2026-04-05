import mongoose from 'mongoose';

const { Schema } = mongoose;

const userAnswerSchema = new Schema({
  answerId: { type: String, unique: true, sparse: true },
  session: { type: Schema.Types.ObjectId, ref: 'Session', required: true },
  question: { type: Schema.Types.ObjectId, ref: 'Question', required: true },
  selectedOption: { type: Schema.Types.ObjectId, ref: 'Option' },
  textResponse: { type: String },
  isCorrect: { type: Boolean, required: true },
  scoreEarned: { type: Number, required: true },
  answeredAt: { type: Date, default: Date.now },
  aiFeedback: { type: String },
  aiSuggestions: { type: String },
}, {
  timestamps: true,
  collection: 'user_answers'
});

const UserAnswer = mongoose.model('UserAnswer', userAnswerSchema);
export default UserAnswer;
