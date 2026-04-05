import mongoose from 'mongoose';

const { Schema } = mongoose;

const userSchema = new Schema({
  userId: { type: String, unique: true, sparse: true }, // Keep old MySQL ID if needed
  username: { type: String, required: true, maxlength: 100 },
  email: { type: String, required: true, unique: true },
  hashedPassword: { type: String, required: true },
  levelTarget: { type: String },
  currentLevel: { type: Number, default: 0 },
  learningStreak: { type: Number, default: 0 },
  totalXP: { type: Number, default: 0 },
  assessmentCompleted: { type: Boolean, default: false },
  lastActivityDate: { type: Date },
  roles: [{ type: Schema.Types.ObjectId, ref: 'Role' }],
}, {
  timestamps: true,
  collection: 'users'
});

const User = mongoose.model('User', userSchema);
export default User;
