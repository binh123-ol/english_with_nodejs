import mongoose from 'mongoose';

const { Schema } = mongoose;

const lessonMaterialSchema = new Schema({
  materialId: { type: String, unique: true, sparse: true },
  subLesson: { type: Schema.Types.ObjectId, ref: 'SubLesson', required: true },
  materialType: { type: String, required: true }, // TEXT, VIDEO, AUDIO, PDF, IMAGE
  title: { type: String, required: true },
  content: { type: String },
  fileUrl: { type: String },
  fileContent: { type: Buffer }, // Store as Buffer if needed (GridFS is better for large files)
  fileName: { type: String },
  contentType: { type: String },
  orderIndex: { type: Number, required: true },
}, {
  timestamps: true,
  collection: 'lesson_materials'
});

const LessonMaterial = mongoose.model('LessonMaterial', lessonMaterialSchema);
export default LessonMaterial;
