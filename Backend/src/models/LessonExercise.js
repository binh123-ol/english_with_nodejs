import mongoose from 'mongoose';

const { Schema } = mongoose;

const exerciseOptionSchema = new Schema({
  optionText: { type: String, required: true },
  isCorrect: { type: Boolean, default: false },
  explanation: { type: String },
});

const lessonExerciseSchema = new Schema({
  exerciseId: { type: String, unique: true, sparse: true },
  subLesson: { type: Schema.Types.ObjectId, ref: 'SubLesson', required: true },
  exerciseType: { type: String, required: true }, // MULTIPLE_CHOICE, FILL_BLANK, etc.
  title: { type: String, required: true },
  questionText: { type: String, required: true },
  correctAnswer: { type: String },
  scorePoints: { type: Number, default: 10 },
  orderIndex: { type: Number, required: true },
  isActive: { type: Boolean, default: true },
  options: [exerciseOptionSchema], // Embedded options
}, {
  timestamps: true,
  collection: 'lesson_exercises'
});

const LessonExercise = mongoose.model('LessonExercise', lessonExerciseSchema);
export default LessonExercise;
