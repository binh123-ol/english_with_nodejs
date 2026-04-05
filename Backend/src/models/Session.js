import mongoose from 'mongoose';

const { Schema } = mongoose;

const sessionSchema = new Schema({
  sessionId: { type: String, unique: true, sparse: true },
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  exam: { type: Schema.Types.ObjectId, ref: 'Exam', required: true },
  startedAt: { type: Date, default: Date.now },
  finishedAt: { type: Date },
  totalCorrect: { type: Number, default: 0 },
  finalScore: { type: Number, default: 0 },
  bandScore: { type: Number },
}, {
  timestamps: true,
  collection: 'sessions'
});

const Session = mongoose.model('Session', sessionSchema);
export default Session;
