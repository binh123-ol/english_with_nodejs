import mongoose from 'mongoose';

const { Schema } = mongoose;

const gameSchema = new Schema({
  gameId: { type: String, unique: true, sparse: true },
  title: { type: String, required: true },
  gameType: { type: String, required: true }, // WORD_MATCH, FLASHCARD, SPELLING, QUIZ, PUZZLE
  level: { type: Number, required: true, min: 0, max: 5 },
  description: { type: String },
  xpReward: { type: Number, default: 5 },
  difficultyLevel: { type: String, required: true }, // EASY, MEDIUM, HARD
  estimatedDurationMinutes: { type: Number },
  isActive: { type: Boolean, default: true },
}, {
  timestamps: true,
  collection: 'games'
});

const Game = mongoose.model('Game', gameSchema);
export default Game;
