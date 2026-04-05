import mongoose from 'mongoose';
import User from './src/models/User.js';
import Exam from './src/models/Exam.js';
import dotenv from 'dotenv';

dotenv.config();

mongoose.connect(process.env.DATABASE_URL).then(async () => {
    try {
        const userId = '69d231d...'; // I will use a dummy ID or fetch the first user
        let user = await User.findOne({});
        console.log("User:", user);
        
        let level = user.currentLevel || 0;
        let target = user.levelTarget;

        let query = { level, isActive: true };
        if (target) query.target = target;
        console.log("Query:", query);

        let exams = await Exam.find(query);
        console.log("Exams:", exams.length);
        
        if (exams.length === 0 && target) {
            exams = await Exam.find({ level, isActive: true });
        }
        
        console.log("Found exams", exams.length);
    } catch(e) {
        console.error(e.stack);
    }
    process.exit(0);
});
