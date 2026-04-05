import mongoose from 'mongoose';

const { Schema } = mongoose;

const sectionSchema = new Schema({
  sectionId: { type: String, unique: true, sparse: true },
  exam: { type: Schema.Types.ObjectId, ref: 'Exam', required: true },
  title: { type: String, required: true },
  instructionText: { type: String },
  mediaUrl: { type: String },
  orderIndex: { type: Number, required: true },
  skillType: { type: String }, // LISTENING, READING, etc.
  questionCount: { type: Number, default: 10 },
}, {
  timestamps: true,
  collection: 'sections'
});

const Section = mongoose.model('Section', sectionSchema);
export default Section;
