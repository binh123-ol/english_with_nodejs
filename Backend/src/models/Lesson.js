import mongoose from 'mongoose';

const { Schema } = mongoose;

const lessonSchema = new Schema({
  lessonId: { type: String, unique: true, sparse: true },
  title: { type: String, required: true },
  lessonType: { type: String, required: true }, // GRAMMAR, VOCABULARY, LISTENING, READING, WRITING, SPEAKING
  level: { type: Number, required: true, min: 0, max: 5 },
  description: { type: String },
  content: { type: String },
  estimatedDurationMinutes: { type: Number },
  xpReward: { type: Number, default: 10 },
  difficultyLevel: { type: String, required: true }, // EASY, MEDIUM, HARD
  orderIndex: { type: Number },
  isActive: { type: Boolean, default: true },
}, {
  timestamps: true,
  collection: 'lessons'
});

const Lesson = mongoose.model('Lesson', lessonSchema);
export default Lesson;
