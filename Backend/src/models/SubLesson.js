import mongoose from 'mongoose';

const { Schema } = mongoose;

const subLessonSchema = new Schema({
  subLessonId: { type: String, unique: true, sparse: true },
  lesson: { type: Schema.Types.ObjectId, ref: 'Lesson', required: true },
  title: { type: String, required: true },
  content: { type: String },
  audioUrl: { type: String },
  videoUrl: { type: String },
  orderIndex: { type: Number, required: true },
  isActive: { type: Boolean, default: true },
}, {
  timestamps: true,
  collection: 'sub_lessons'
});

const SubLesson = mongoose.model('SubLesson', subLessonSchema);
export default SubLesson;
