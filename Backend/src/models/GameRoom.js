import mongoose from 'mongoose';

const { Schema } = mongoose;

const gameRoomSchema = new Schema({
  roomId: { type: String, unique: true, sparse: true },
  game: { type: Schema.Types.ObjectId, ref: 'Game', required: true },
  roomName: { type: String, required: true },
  maxPlayers: { type: Number, default: 4 },
  currentPlayers: { type: Number, default: 0 },
  status: { type: String, default: 'WAITING' }, // WAITING, PLAYING, FINISHED
  gameConfig: { type: Schema.Types.Mixed }, // Structured config object
  startedAt: { type: Date },
  finishedAt: { type: Date },
}, {
  timestamps: true,
  collection: 'game_rooms'
});

const GameRoom = mongoose.model('GameRoom', gameRoomSchema);
export default GameRoom;
