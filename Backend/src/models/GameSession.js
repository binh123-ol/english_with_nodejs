import mongoose from 'mongoose';

const { Schema } = mongoose;

const gameSessionSchema = new Schema({
  gameSessionId: { type: String, unique: true, sparse: true },
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  game: { type: Schema.Types.ObjectId, ref: 'Game', required: true },
  score: { type: Number },
  xpEarned: { type: Number, default: 0 },
  completed: { type: Boolean, default: false },
  startedAt: { type: Date, default: Date.now },
  completedAt: { type: Date },
}, {
  timestamps: true,
  collection: 'game_sessions'
});

const GameSession = mongoose.model('GameSession', gameSessionSchema);
export default GameSession;
