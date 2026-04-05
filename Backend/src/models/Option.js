import mongoose from 'mongoose';

const { Schema } = mongoose;

const optionSchema = new Schema({
  optionId: { type: String, unique: true, sparse: true },
  question: { type: Schema.Types.ObjectId, ref: 'Question', required: true },
  optionText: { type: String, required: true, maxlength: 500 },
  isCorrect: { type: Boolean, default: false },
  explanation: { type: String },
}, {
  timestamps: true,
  collection: 'options'
});

const Option = mongoose.model('Option', optionSchema);
export default Option;
