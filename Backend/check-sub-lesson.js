import mongoose from 'mongoose';
import dotenv from 'dotenv';
import SubLesson from './src/models/SubLesson.js';
import LessonMaterial from './src/models/LessonMaterial.js';
import LessonExercise from './src/models/LessonExercise.js';

dotenv.config();

const checkData = async () => {
  try {
    await mongoose.connect(process.env.DATABASE_URL || 'mongodb://localhost:27017/english_learning');
    console.log('Connected to DB');

    const subLessonId = '98785a28-77d5-446e-a3bf-58c83c10e111';
    
    const subLesson = await SubLesson.findOne({ subLessonId });
    console.log('SubLesson found:', subLesson);

    if (subLesson) {
      const materials = await LessonMaterial.find({ subLesson: subLesson._id });
      console.log('Materials count:', materials.length);
      console.log('Materials:', materials);

      const exercises = await LessonExercise.find({ subLesson: subLesson._id });
      console.log('Exercises count:', exercises.length);
      console.log('Exercises:', exercises);
    } else {
      console.log('SubLesson not found in DB with that ID');
    }

    await mongoose.disconnect();
  } catch (err) {
    console.error(err);
  }
};

checkData();
