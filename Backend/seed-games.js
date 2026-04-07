import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { v4 as uuidv4 } from 'uuid';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/english_learning';

const levels = {
  A2: { value: 1, label: 'A2 - Elementary' },
  B1: { value: 2, label: 'B1 - Intermediate' },
  B2: { value: 3, label: 'B2 - Upper Intermediate' }
};

const gamesData = [
  // --- WORD_MATCH ---
  {
    title: 'A2 Word Match: Daily Objects',
    gameType: 'WORD_MATCH',
    level: levels.A2.value,
    difficultyLevel: 'EASY',
    description: 'Match basic daily objects with their Vietnamese meaning.',
    content: [
      { pairId: uuidv4(), englishWord: 'Knife', vietnameseTranslation: 'Con dao' },
      { pairId: uuidv4(), englishWord: 'Plate', vietnameseTranslation: 'Cái đĩa' },
      { pairId: uuidv4(), englishWord: 'Spoon', vietnameseTranslation: 'Cái thìa' },
      { pairId: uuidv4(), englishWord: 'Fork', vietnameseTranslation: 'Cái dĩa' },
      { pairId: uuidv4(), englishWord: 'Sugar', vietnameseTranslation: 'Đường' },
      { pairId: uuidv4(), englishWord: 'Salt', vietnameseTranslation: 'Muối' },
      { pairId: uuidv4(), englishWord: 'Cup', vietnameseTranslation: 'Cái tách' },
      { pairId: uuidv4(), englishWord: 'Napkin', vietnameseTranslation: 'Khăn ăn' }
    ]
  },
  {
    title: 'B1 Word Match: Professional Travel',
    gameType: 'WORD_MATCH',
    level: levels.B1.value,
    difficultyLevel: 'MEDIUM',
    description: 'Learn travel-related vocabulary for your next trip.',
    content: [
      { pairId: uuidv4(), englishWord: 'Itinerary', vietnameseTranslation: 'Lịch trình' },
      { pairId: uuidv4(), englishWord: 'Accommodation', vietnameseTranslation: 'Chỗ ở' },
      { pairId: uuidv4(), englishWord: 'Departure', vietnameseTranslation: 'Sự khởi hành' },
      { pairId: uuidv4(), englishWord: 'Destination', vietnameseTranslation: 'Điểm đến' },
      { pairId: uuidv4(), englishWord: 'Sightseeing', vietnameseTranslation: 'Sự tham quan' },
      { pairId: uuidv4(), englishWord: 'Passport', vietnameseTranslation: 'Hộ chiếu' },
      { pairId: uuidv4(), englishWord: 'Reservation', vietnameseTranslation: 'Sự đặt chỗ' },
      { pairId: uuidv4(), englishWord: 'Insurance', vietnameseTranslation: 'Bảo hiểm' }
    ]
  },
  {
    title: 'B2 Word Match: Environmental Issues',
    gameType: 'WORD_MATCH',
    level: levels.B2.value,
    difficultyLevel: 'HARD',
    description: 'Master academic terms regarding the environment.',
    content: [
      { pairId: uuidv4(), englishWord: 'Sustainability', vietnameseTranslation: 'Sự bền vững' },
      { pairId: uuidv4(), englishWord: 'Biodiversity', vietnameseTranslation: 'Đa dạng sinh học' },
      { pairId: uuidv4(), englishWord: 'Conservation', vietnameseTranslation: 'Sự bảo tồn' },
      { pairId: uuidv4(), englishWord: 'Deforestation', vietnameseTranslation: 'Nạn phá rừng' },
      { pairId: uuidv4(), englishWord: 'Ecosystem', vietnameseTranslation: 'Hệ sinh thái' },
      { pairId: uuidv4(), englishWord: 'Renewable', vietnameseTranslation: 'Có thể tái tạo' },
      { pairId: uuidv4(), englishWord: 'Contamination', vietnameseTranslation: 'Sự nhiễm bẩn' },
      { pairId: uuidv4(), englishWord: 'Emission', vietnameseTranslation: 'Khí thải' }
    ]
  },

  // --- FLASHCARD ---
  {
    title: 'A2 Flashcards: Basic Verbs',
    gameType: 'FLASHCARD',
    level: levels.A2.value,
    difficultyLevel: 'EASY',
    description: 'Flip cards to learn common action verbs.',
    content: [
      { cardId: uuidv4(), front: 'To cook', back: 'Nấu ăn', example: 'I like to cook dinner for my family.' },
      { cardId: uuidv4(), front: 'To clean', back: 'Dọn dẹp', example: 'I clean my room every Saturday.' },
      { cardId: uuidv4(), front: 'To dance', back: 'Nhảy múa', example: 'They love to dance at the party.' },
      { cardId: uuidv4(), front: 'To laugh', back: 'Cười', example: 'The joke made everyone laugh.' }
    ]
  },
  {
    title: 'B1 Flashcards: Office Vocabulary',
    gameType: 'FLASHCARD',
    level: levels.B1.value,
    difficultyLevel: 'MEDIUM',
    description: 'Prepare for workplace communication.',
    content: [
      { cardId: uuidv4(), front: 'Colleague', back: 'Đồng nghiệp', example: 'My colleagues are very helpful.' },
      { cardId: uuidv4(), front: 'Promotion', back: 'Thăng chức', example: 'He received a promotion after a year.' },
      { cardId: uuidv4(), front: 'Salary', back: 'Lương', example: 'The annual salary is paid monthly.' },
      { cardId: uuidv4(), front: 'Interview', back: 'Phỏng vấn', example: 'The job interview went well.' }
    ]
  },
  {
    title: 'B2 Flashcards: Abstract Concepts',
    gameType: 'FLASHCARD',
    level: levels.B2.value,
    difficultyLevel: 'HARD',
    description: 'Deepen your knowledge of complex ideas.',
    content: [
      { cardId: uuidv4(), front: 'Perception', back: 'Sự nhận thức', example: 'Our perception of reality can be biased.' },
      { cardId: uuidv4(), front: 'Empathy', back: 'Sự thấu cảm', example: 'Empathy is crucial for social harmony.' },
      { cardId: uuidv4(), front: 'Ambiguity', back: 'Sự mơ hồ', example: 'The poem is full of ambiguity.' },
      { cardId: uuidv4(), front: 'Authenticity', back: 'Sự đích thực', example: 'The museum verified the authenticity of the painting.' }
    ]
  },

  // --- SPELLING ---
  {
    title: 'A2 Spelling: School Life',
    gameType: 'SPELLING',
    level: levels.A2.value,
    difficultyLevel: 'EASY',
    description: 'Listen and type the correct spelling.',
    content: [
      { wordId: uuidv4(), word: 'Homework', hint: 'Work from school done at home' },
      { wordId: uuidv4(), word: 'Dictionary', hint: 'Book for looking up words' },
      { wordId: uuidv4(), word: 'Teacher', hint: 'Person who teaches' },
      { wordId: uuidv4(), word: 'Blackboard', hint: 'Board for writing in class' }
    ]
  },
  {
    title: 'B1 Spelling: Healthcare',
    gameType: 'SPELLING',
    level: levels.B1.value,
    difficultyLevel: 'MEDIUM',
    description: 'Learn to spell medical and health terms.',
    content: [
      { wordId: uuidv4(), word: 'Medicine', hint: 'Treatment for illness' },
      { wordId: uuidv4(), word: 'Appointment', hint: 'Meeting with a doctor' },
      { wordId: uuidv4(), word: 'Symptom', hint: 'Sign of an illness' },
      { wordId: uuidv4(), word: 'Healthy', hint: 'Being in good health' }
    ]
  },
  {
    title: 'B2 Spelling: Science & Research',
    gameType: 'SPELLING',
    level: levels.B2.value,
    difficultyLevel: 'HARD',
    description: 'Academic spelling challenge.',
    content: [
      { wordId: uuidv4(), word: 'Hypothesis', hint: 'Proposed explanation' },
      { wordId: uuidv4(), word: 'Experiment', hint: 'Scientific procedure' },
      { wordId: uuidv4(), word: 'Consequence', hint: 'Result of an action' },
      { wordId: uuidv4(), word: 'Significant', hint: 'Important or noticeable' }
    ]
  },

  // --- QUIZ ---
  {
    title: 'A2 Quiz: Basic Tenses',
    gameType: 'QUIZ',
    level: levels.A2.value,
    difficultyLevel: 'EASY',
    description: 'Test your knowledge of Present Simple and Past Simple.',
    content: [
      {
        questionId: uuidv4(),
        question: 'Yesterday, I ___ to the cinema.',
        optionA: 'go',
        optionB: 'went',
        optionC: 'gone',
        optionD: 'going',
        correctAnswer: 1,
        explanation: 'The past simple of "go" is "went".'
      },
      {
        questionId: uuidv4(),
        question: 'She ___ apples every morning.',
        optionA: 'eat',
        optionB: 'eats',
        optionC: 'eating',
        optionD: 'ate',
        correctAnswer: 1,
        explanation: 'Third-person singular "she" takes "eats" in present simple.'
      }
    ]
  },
  {
    title: 'B1 Quiz: Intermediate Grammar',
    gameType: 'QUIZ',
    level: levels.B1.value,
    difficultyLevel: 'MEDIUM',
    description: 'Mixed grammar quiz for intermediate learners.',
    content: [
      {
        questionId: uuidv4(),
        question: 'I have known him ___ 2010.',
        optionA: 'for',
        optionB: 'since',
        optionC: 'during',
        optionD: 'from',
        correctAnswer: 1,
        explanation: '"Since" is used for a specific point in time.'
      },
      {
        questionId: uuidv4(),
        question: 'If it ___ tomorrow, we will stay home.',
        optionA: 'rains',
        optionB: 'rain',
        optionC: 'will rain',
        optionD: 'raining',
        correctAnswer: 0,
        explanation: 'In first conditional, we use present simple in the if-clause.'
      }
    ]
  },
  {
    title: 'B2 Quiz: Advanced Academic Structures',
    gameType: 'QUIZ',
    level: levels.B2.value,
    difficultyLevel: 'HARD',
    description: 'Challenge yourself with advanced IELTS-level grammar.',
    content: [
      {
        questionId: uuidv4(),
        question: 'Hardly ___ when the phone rang.',
        optionA: 'I had arrived',
        optionB: 'had I arrived',
        optionC: 'I arrived',
        optionD: 'was I arriving',
        correctAnswer: 1,
        explanation: 'Inversion occurs with "Hardly... when".'
      },
      {
        questionId: uuidv4(),
        question: 'The committee suggested that he ___ the chairman.',
        optionA: 'become',
        optionB: 'becomes',
        optionC: 'became',
        optionD: 'has become',
        correctAnswer: 0,
        explanation: 'Subjunctive mood is used after "suggested that".'
      }
    ]
  },

  // --- PUZZLE ---
  {
    title: 'A2 Puzzle: Animal Sentences',
    gameType: 'PUZZLE',
    level: levels.A2.value,
    difficultyLevel: 'EASY',
    description: 'Unscramble sentences about animals.',
    content: [
      { puzzleId: uuidv4(), sentence: 'The cat is sleeping on the mat', hint: 'A common pet resting' },
      { puzzleId: uuidv4(), sentence: 'Dogs are very loyal animals', hint: 'Man\'s best friend' }
    ]
  },
  {
    title: 'B1 Puzzle: Career Talk',
    gameType: 'PUZZLE',
    level: levels.B1.value,
    difficultyLevel: 'MEDIUM',
    description: 'Unscramble job-related sentences.',
    content: [
      { puzzleId: uuidv4(), sentence: 'She has a meeting at ten o\'clock', hint: 'Business schedule' },
      { puzzleId: uuidv4(), sentence: 'He is looking for a new job', hint: 'Employment search' }
    ]
  },
  {
    title: 'B2 Puzzle: Environmental Policy',
    gameType: 'PUZZLE',
    level: levels.B2.value,
    difficultyLevel: 'HARD',
    description: 'Unscramble academic sentences about nature.',
    content: [
      { puzzleId: uuidv4(), sentence: 'Sustainable development is crucial for our future', hint: 'Long-term environmental goal' },
      { puzzleId: uuidv4(), sentence: 'The government implemented new laws to reduce pollution', hint: 'Legal action against contamination' }
    ]
  }
];

const seedGames = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB.');

    const db = mongoose.connection.db;

    // Clear existing games to avoid duplicates and fix errors
    console.log('🗑️ Clearing existing games and content...');
    await db.collection('games').deleteMany({});
    await db.collection('game_contents').deleteMany({});

    console.log('--- 🎮 Seeding Games ---');

    for (const data of gamesData) {
      const gameId = uuidv4();
      const gameResult = await db.collection('games').insertOne({
        gameId,
        title: data.title,
        gameType: data.gameType,
        level: data.level,
        difficultyLevel: data.difficultyLevel,
        description: data.description,
        xpReward: data.difficultyLevel === 'EASY' ? 10 : data.difficultyLevel === 'MEDIUM' ? 20 : 30,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      });

      await db.collection('game_contents').insertOne({
        game: gameResult.insertedId,
        gameType: data.gameType,
        content: data.content,
        createdAt: new Date(),
        updatedAt: new Date()
      });

      console.log(`   ✅ Seeded ${data.gameType} - ${data.title}`);
    }

    console.log('✨ SUCCESS: All games seeded with correct structures.');
    process.exit(0);
  } catch (error) {
    console.error('❌ SEEDING ERROR:', error);
    process.exit(1);
  }
};

seedGames();
