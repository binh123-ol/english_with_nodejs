import mongoose from 'mongoose';
import dotenv from 'dotenv';
import AssessmentQuestion from './src/models/AssessmentQuestion.js';

dotenv.config();

const questions = [
  {
    questionId: 'q-listening-001',
    skillType: 'LISTENING',
    questionType: 'MULTIPLE_CHOICE',
    textContent: 'What is the main topic of the conversation?',
    audioFileUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    scorePoints: 10,
    difficultyLevel: 'EASY',
    orderIndex: 1,
    options: [
      { optionText: 'Music and Arts', isCorrect: true },
      { optionText: 'Sports and Health', isCorrect: false },
      { optionText: 'Travel and Leisure', isCorrect: false },
      { optionText: 'Business and Economy', isCorrect: false }
    ]
  },
  {
    questionId: 'q-reading-001',
    skillType: 'READING',
    questionType: 'MULTIPLE_CHOICE',
    readingPassage: 'The internet has changed the way people communicate across the globe...',
    textContent: 'According to the passage, how has the internet affected communication?',
    scorePoints: 10,
    difficultyLevel: 'MEDIUM',
    orderIndex: 2,
    options: [
      { optionText: 'It made it faster and easier', isCorrect: true },
      { optionText: 'It made it more expensive', isCorrect: false },
      { optionText: 'It decreased social interaction', isCorrect: false }
    ]
  },
  {
    questionId: 'q-writing-001',
    skillType: 'WRITING',
    questionType: 'TEXT_INPUT',
    textContent: 'Write a short paragraph (50-100 words) about your favorite hobby.',
    scorePoints: 20,
    difficultyLevel: 'MEDIUM',
    orderIndex: 3
  },
  {
    questionId: 'q-speaking-001',
    skillType: 'SPEAKING',
    questionType: 'TEXT_INPUT',
    textContent: 'Describe your typical daily routine.',
    scorePoints: 20,
    difficultyLevel: 'MEDIUM',
    orderIndex: 4
  },
  {
    questionId: 'q-grammar-001',
    skillType: 'GRAMMAR',
    questionType: 'MULTIPLE_CHOICE',
    textContent: 'Choose the correct form: She _____ to the store every morning.',
    scorePoints: 10,
    difficultyLevel: 'EASY',
    orderIndex: 5,
    options: [
      { optionText: 'goes', isCorrect: true },
      { optionText: 'go', isCorrect: false },
      { optionText: 'gone', isCorrect: false },
      { optionText: 'going', isCorrect: false }
    ]
  },
  {
    questionId: 'q-vocabulary-001',
    skillType: 'VOCABULARY',
    questionType: 'MULTIPLE_CHOICE',
    textContent: 'What is a synonym for "Enormous"?',
    scorePoints: 10,
    difficultyLevel: 'EASY',
    orderIndex: 6,
    options: [
      { optionText: 'Huge', isCorrect: true },
      { optionText: 'Small', isCorrect: false },
      { optionText: 'Weak', isCorrect: false },
      { optionText: 'Fast', isCorrect: false }
    ]
  }
];

async function seedData() {
  try {
    await mongoose.connect(process.env.DATABASE_URL);
    console.log('✅ Connected to MongoDB for seeding...');
    
    // Clear existing questions if any
    await AssessmentQuestion.deleteMany({});
    console.log('🗑️  Existing questions cleared.');
    
    // Insert new questions
    await AssessmentQuestion.insertMany(questions);
    console.log('✨ Seeded 6 assessment questions successfully!');
    
    await mongoose.disconnect();
    console.log('👋 Disconnected from MongoDB.');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding data:', error);
    process.exit(1);
  }
}

seedData();
