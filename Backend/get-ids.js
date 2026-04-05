import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Role from './src/models/Role.js';

dotenv.config();

const main = async () => {
    try {
        await mongoose.connect(process.env.DATABASE_URL || 'mongodb://127.0.0.1:27017/english_learning');
        const roles = await Role.find({});
        console.log('--- BIỂU ĐỒ ROLE TRONG MONGODB ---');
        roles.forEach(r => {
            console.log(`${r.name}: ${r._id.toString()}`);
        });
        process.exit(0);
    } catch (e) {
        console.error(e);
        process.exit(1);
    }
};
main();
