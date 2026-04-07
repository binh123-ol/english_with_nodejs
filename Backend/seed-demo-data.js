import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { v4 as uuidv4 } from 'uuid';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/english_learning';

const levels = [
  { value: 0, label: 'A1 - Beginner (IELTS 1.0-2.0)' },
  { value: 1, label: 'A2 - Elementary (IELTS 3.0)' },
  { value: 2, label: 'B1 - Intermediate (IELTS 4.0-5.0)' },
  { value: 3, label: 'B2 - Upper Intermediate (IELTS 5.5-6.5)' },
  { value: 4, label: 'C1 - Advanced (IELTS 7.0-8.0)' },
  { value: 5, label: 'C2 - Mastery (IELTS 8.5-9.0)' }
];

const ieltsContentBank = {
  0: { // A1
    topics: ['Family', 'Colors', 'Numbers', 'Basic Verbs'],
    questions: [
      { q: "What is the opposite of 'Big'?", a: 'Small', o: ['Small', 'Large', 'Cold', 'Hot'] },
      { q: "I ____ a student.", a: 'am', o: ['am', 'is', 'are', 'be'] },
      { q: "My father's brother is my ____.", a: 'uncle', o: ['uncle', 'aunt', 'cousin', 'grandfather'] }
    ]
  },
  2: { // B1
    topics: ['Travel', 'Work', 'Environment', 'Consumerism'],
    questions: [
      { q: "Many species are at risk of ____ due to habitat loss.", a: 'extinction', o: ['extinction', 'evolution', 'pollution', 'conservation'] },
      { q: "If I ____ more money, I would travel the world.", a: 'had', o: ['had', 'have', 'will have', 'am having'] },
      { q: "The primary ____ of the study was to identify trends.", a: 'objective', o: ['objective', 'subject', 'reason', 'part'] }
    ]
  },
  4: { // C1
    topics: ['Globalization', 'Abstract Philosophy', 'Scientific Innovation', 'Linguistics'],
    questions: [
      { q: "The hypothesis was ____ by subsequent empirical data.", a: 'invalidated', o: ['invalidated', 'substantiated', 'extrapolated', 'corroborated'] },
      { q: "The socio-economic ____ of the policy were unforeseen.", a: 'ramifications', o: ['ramifications', 'benefits', 'parts', 'meanings'] },
      { q: "The author's tone can best be described as ____.", a: 'cynical', o: ['cynical', 'optimistic', 'objective', 'indifferent'] }
    ]
  }
};

const getRealisticQuestion = (levelValue, index) => {
  const bank = ieltsContentBank[levelValue] || ieltsContentBank[levelValue - 1] || ieltsContentBank[0];
  const qSet = bank.questions[index % bank.questions.length];
  return {
    text: qSet.q.replace('Question', `Q${index}`),
    correct: qSet.a,
    options: qSet.o
  };
};

const seedData = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB.');

    const db = mongoose.connection.db;

    // Clear existing data
    console.log('🗑️ Clearing ALL data collections...');
    const collections = [
      'lessons', 'sub_lessons', 'lesson_materials', 'lesson_exercises', 
      'exams', 'sections', 'questions', 'options', 
      'games', 'game_contents',
      'learning_paths', 'user_progress', 'sessions', 'assessment_results'
    ];
    for (const coll of collections) {
        try {
            await db.collection(coll).deleteMany({});
            console.log(`   - Cleared ${coll}`);
        } catch (e) {
            console.log(`   - Skipping ${coll} (does not exist yet)`);
        }
    }

    console.log('--- 📚 Seeding IELTS-Style Lessons ---');
    for (const level of levels) {
      const lessonId = uuidv4();
      const topic = ieltsContentBank[level.value]?.topics[0] || 'English Mastery';
      
      const lessonResult = await db.collection('lessons').insertOne({
        lessonId,
        title: `IELTS Academic: ${topic} & Grammar`,
        lessonType: 'VOCABULARY',
        level: level.value,
        difficultyLevel: level.value < 2 ? 'EASY' : level.value < 4 ? 'MEDIUM' : 'HARD',
        description: `Master high-frequency academic vocabulary and complex structures related to ${topic}.`,
        xpReward: 50,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      });

      const subLessonId = uuidv4();
      const subResult = await db.collection('sub_lessons').insertOne({
        subLessonId,
        lesson: lessonResult.insertedId,
        title: `Focus: ${topic} in Writing Task 2`,
        content: `<h3>Mastering Academic Context</h3><p>In the IELTS exam, understanding context is crucial. This module focuses on ${topic}.</p>`,
        orderIndex: 1,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      });

      await db.collection('lesson_materials').insertOne({
        materialId: uuidv4(),
        subLesson: subResult.insertedId,
        title: `Advanced Reading: The Impact of ${topic}`,
        materialType: 'TEXT',
        content: `<p>A comprehensive analysis of how ${topic} influences modern society and academic discourse.</p>`,
        orderIndex: 1,
        createdAt: new Date(),
        updatedAt: new Date()
      });

      const exercises = [];
      for (let i = 1; i <= 10; i++) {
        const qData = getRealisticQuestion(level.value, i);
        exercises.push({
          exerciseId: uuidv4(),
          subLesson: subResult.insertedId,
          title: `Diagnostic Quiz #${i}`,
          exerciseType: 'MULTIPLE_CHOICE',
          questionText: qData.text,
          correctAnswer: qData.correct,
          scorePoints: 10,
          orderIndex: i,
          options: qData.options.map((opt, idx) => ({
            optionId: uuidv4(),
            optionText: opt,
            isCorrect: opt === qData.correct,
            orderIndex: idx + 1
          })),
          createdAt: new Date(),
          updatedAt: new Date()
        });
      }
      await db.collection('lesson_exercises').insertMany(exercises);
    }

    console.log('--- 📝 Seeding 40-Question IELTS Exams ---');
    for (const level of levels) {
      const examResult = await db.collection('exams').insertOne({
        examId: uuidv4(),
        title: `IELTS Academic Full Test - ${level.label}`,
        examType: 'FINAL',
        level: level.value,
        target: level.label.split('(')[1]?.replace(')', '') || level.label,
        durationMinutes: 60,
        totalScore: 100,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      });

      const sectionId = uuidv4();
      const sectionResult = await db.collection('sections').insertOne({
        sectionId,
        exam: examResult.insertedId,
        title: 'Section 1: Academic Vocabulary and Sentence Structure',
        description: 'This section evaluates your ability to identify and use precise academic terms.',
        orderIndex: 1,
        createdAt: new Date(),
        updatedAt: new Date()
      });

      for (let i = 1; i <= 40; i++) {
        const qData = getRealisticQuestion(level.value, i);
        const questionResult = await db.collection('questions').insertOne({
          questionId: uuidv4(),
          exam: examResult.insertedId,
          section: sectionResult.insertedId,
          textContent: qData.text,
          questionType: 'MULTIPLE_CHOICE',
          scorePoints: 2.5,
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date()
        });

        await db.collection('options').insertMany(qData.options.map((opt, idx) => ({
          optionId: uuidv4(),
          question: questionResult.insertedId,
          optionText: opt,
          isCorrect: opt === qData.correct,
          orderIndex: idx + 1
        })));
      }
      console.log(`   ✅ Seeded 40 IELTS questions for ${level.label} Exam.`);
    }

    console.log('✨ SUCCESS: Seeded 240+ professional questions. Progress cleared.');
    process.exit(0);
  } catch (error) {
    console.error('❌ CRITICAL SEEDING ERROR:', error);
    process.exit(1);
  }
};

seedData();
