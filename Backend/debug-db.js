import mongoose from 'mongoose';
import dotenv from 'dotenv';
import LessonMaterial from './src/models/LessonMaterial.js';
import LessonExercise from './src/models/LessonExercise.js';

dotenv.config();

const listAll = async () => {
    try {
        await mongoose.connect(process.env.DATABASE_URL || 'mongodb://localhost:27017/english_learning');
        console.log('Connected to DB');

        const materialCount = await LessonMaterial.countDocuments();
        const exerciseCount = await LessonExercise.countDocuments();

        console.log('Total materials:', materialCount);
        console.log('Total exercises:', exerciseCount);

        const someMaterials = await LessonMaterial.find().limit(5);
        console.log('Sample materials:', someMaterials);

        await mongoose.disconnect();
    } catch (err) {
        console.error(err);
    }
};

listAll();
