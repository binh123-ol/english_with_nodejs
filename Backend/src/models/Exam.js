import mongoose from 'mongoose';

const { Schema } = mongoose;

const examSchema = new Schema({
  examId: { type: String, unique: true, sparse: true },
  title: { type: String, required: true },
  examType: { type: String, required: true }, // e.g., PLACEMENT, MIDTERM, FINAL
  level: { type: Number },
  target: { type: String },
  durationMinutes: { type: Number, required: true },
  totalScore: { type: Number, required: true },
  isDynamic: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
}, {
  timestamps: true,
  collection: 'exams'
});

const Exam = mongoose.model('Exam', examSchema);
export default Exam;
