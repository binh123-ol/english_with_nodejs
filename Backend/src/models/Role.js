import mongoose from 'mongoose';

const { Schema } = mongoose;

const roleSchema = new Schema({
  name: { type: String, required: true, unique: true, maxlength: 50 },
}, {
  timestamps: true,
  collection: 'roles'
});

const Role = mongoose.model('Role', roleSchema);
export default Role;
