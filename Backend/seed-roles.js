import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Role from './src/models/Role.js';

dotenv.config();

const MONGODB_URI = process.env.DATABASE_URL || 'mongodb://localhost:27017/english_learning';

const seedRoles = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Đã kết nối MongoDB để nạp dữ liệu Role...');

    const rolesToAdd = [
      { name: 'ROLE_USER' },
      { name: 'ROLE_ADMIN' },
      { name: 'ROLE_TEACHER' }
    ];

    for (const roleData of rolesToAdd) {
      const existingRole = await Role.findOne({ name: roleData.name });
      if (!existingRole) {
        await Role.create(roleData);
        console.log(`+ Đã tạo Role: ${roleData.name}`);
      } else {
        console.log(`- Role ${roleData.name} đã tồn tại.`);
      }
    }

    console.log('🚀 Hoàn tất nạp dữ liệu Role!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Lỗi khi nạp dữ liệu Role:', error.message);
    process.exit(1);
  }
};

seedRoles();
