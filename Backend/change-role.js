import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './src/models/User.js';
import Role from './src/models/Role.js';

dotenv.config();

const MONGODB_URI = process.env.DATABASE_URL || 'mongodb://localhost:27017/english_learning';

const changeUserRole = async (email, roleName) => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB...');

    // Find User
    const user = await User.findOne({ email });
    if (!user) {
      console.log(`❌ User with email "${email}" not found.`);
      process.exit(1);
    }

    // Find Role
    const role = await Role.findOne({ name: roleName });
    if (!role) {
      console.log(`❌ Role "${roleName}" not found in DB.`);
      console.log('Available roles:', (await Role.find()).map(r => r.name).join(', '));
      process.exit(1);
    }

    // Update User
    // Here we replace the roles array with just this role, or you could push it
    user.roles = [role._id];
    await user.save();

    console.log(`🚀 Success! User "${user.username}" (${email}) is now: ${roleName}`);
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

// --- SETTINGS ---
const targetEmail = 'admin@example.com'; // <--- Thay đổi email ở đây
const targetRole = 'ROLE_ADMIN';         // <--- ROLE_USER, ROLE_ADMIN, hoặc ROLE_TEACHER
// ----------------

changeUserRole(targetEmail, targetRole);
