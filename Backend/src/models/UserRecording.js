import mongoose from 'mongoose';

const { Schema } = mongoose;

const userRecordingSchema = new Schema({
  recordingId: { type: String, unique: true, sparse: true },
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  audioData: { type: Buffer, required: true }, // Binary audio data
  contentType: { type: String, required: true }, // audio/webm, audio/wav, etc.
  recordingType: { type: String, required: true }, // LESSON, EXAM, GAME, CONVERSATION
  referenceId: { type: String, required: true },
  transcription: { type: String },
  pronunciationScore: { type: Number },
}, {
  timestamps: true,
  collection: 'user_recordings'
});

const UserRecording = mongoose.model('UserRecording', userRecordingSchema);
export default UserRecording;
