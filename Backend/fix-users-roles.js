import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './src/models/User.js';
import Role from './src/models/Role.js';

dotenv.config();

const MONGODB_URI = process.env.DATABASE_URL || 'mongodb://localhost:27017/english_learning';

const checkAndFix = async () => {
    try {
        await mongoose.connect(MONGODB_URI);
        console.log('✅ Connected to MongoDB check...');

        const rolesTotal = await Role.countDocuments();
        console.log(`- Current Roles in DB: ${rolesTotal}`);

        // Find users with empty roles
        const usersToFix = await User.find({ roles: { $size: 0 } });
        console.log(`- Users without any roles: ${usersToFix.length}`);

        if (usersToFix.length > 0) {
            const userRole = await Role.findOne({ name: 'ROLE_USER' });
            if (userRole) {
                console.log(`- Fixing ${usersToFix.length} users...`);
                await User.updateMany(
                    { roles: { $size: 0 } },
                    { $set: { roles: [userRole._id] } }
                );
                console.log('✅ Updated users successfully.');
            } else {
                console.log('❌ ROLE_USER not found, cannot fix users.');
            }
        }

        process.exit(0);
    } catch (e) {
        console.error('Error:', e);
        process.exit(1);
    }
};

checkAndFix();
