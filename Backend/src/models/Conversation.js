import mongoose from 'mongoose';

const { Schema } = mongoose;

const conversationSchema = new Schema({
  conversationId: { type: String, unique: true, sparse: true },
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  topic: { type: String },
  difficultyLevel: { type: String, default: 'A1' },
  status: { type: String, default: 'ACTIVE' }, // ACTIVE, COMPLETED, PAUSED
  messagesCount: { type: Number, default: 0 },
  xpEarned: { type: Number, default: 0 },
  startedAt: { type: Date },
  endedAt: { type: Date },
}, {
  timestamps: true,
  collection: 'conversations'
});

const Conversation = mongoose.model('Conversation', conversationSchema);
export default Conversation;
