import mongoose from 'mongoose';

const { Schema } = mongoose;

const conversationMessageSchema = new Schema({
  messageId: { type: String, unique: true, sparse: true },
  conversation: { type: Schema.Types.ObjectId, ref: 'Conversation', required: true },
  senderType: { type: String, required: true }, // USER, AI
  content: { type: String, required: true },
  pronunciationScore: { type: Number },
  grammarErrors: { type: Schema.Types.Mixed }, // Structured errors
  spellingErrors: { type: Schema.Types.Mixed }, // Structured errors
  feedback: { type: String },
  audioUrl: { type: String },
  sentAt: { type: Date, default: Date.now },
}, {
  timestamps: true,
  collection: 'conversation_messages'
});

const ConversationMessage = mongoose.model('ConversationMessage', conversationMessageSchema);
export default ConversationMessage;
