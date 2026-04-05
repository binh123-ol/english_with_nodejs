import mongoose from 'mongoose';

const { Schema } = mongoose;

const gameContentSchema = new Schema({
  game: { type: Schema.Types.ObjectId, ref: 'Game', required: true },
  gameType: { type: String, required: true }, // WORD_MATCH, FLASHCARD, SPELLING, QUIZ, PUZZLE
  
  // common fields
  content: { type: Schema.Types.Mixed, required: true }, 
  /* 
    Example content structures:
    WORD_MATCH: [{ word: 'Apple', translation: 'Quả táo' }]
    FLASHCARD: [{ front: 'Hello', back: 'Xin chào', audioUrl: '...' }]
    SPELLING: [{ word: 'Environment', hint: 'Môi trường', audioUrl: '...' }]
    QUIZ: [{ question: '...', options: [{ text: '...', isCorrect: true }] }]
    PUZZLE: { pieces: [...], solution: '...' }
  */
}, {
  timestamps: true,
  collection: 'game_contents'
});

const GameContent = mongoose.model('GameContent', gameContentSchema);
export default GameContent;
