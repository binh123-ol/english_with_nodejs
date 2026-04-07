import express from 'express';
import path from 'path';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import mongoose from 'mongoose';

dotenv.config();

const app = express();

// Middlewares
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:3001'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));
app.use(helmet({
  crossOriginResourcePolicy: false,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from uploads directory
app.use('/api/files', express.static(path.join(process.cwd(), 'uploads')));

import authRoutes from './routes/authRoutes.js';
import lessonRoutes from './routes/lessonRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import examRoutes from './routes/examRoutes.js';
import gameRoutes from './routes/gameRoutes.js';
import userRoutes from './routes/userRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';
import conversationRoutes from './routes/conversationRoutes.js';
import fileRoutes from './routes/fileRoutes.js';
import assessmentRoutes from './routes/assessmentRoutes.js';
import speechRoutes from './routes/speechRoutes.js';
import sessionRoutes from './routes/sessionRoutes.js';
import subLessonRoutes from './routes/subLessonRoutes.js';
import sectionRoutes from './routes/sectionRoutes.js';
import questionRoutes from './routes/questionRoutes.js';
import optionRoutes from './routes/optionRoutes.js';

// Basic route
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', message: 'Backend is running with Mongoose!' });
});

// Define routes
app.use('/api/auth', authRoutes);
app.use('/api/lessons', lessonRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/exams', examRoutes);
app.use('/api/games', gameRoutes);
app.use('/api/users', userRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/conversations', conversationRoutes);
app.use('/api/files', fileRoutes);
app.use('/api/assessments', assessmentRoutes);
app.use('/api/speech', speechRoutes);
app.use('/api/sessions', sessionRoutes);
app.use('/api/sub-lessons', subLessonRoutes);
app.use('/api/sections', sectionRoutes);
app.use('/api/questions', questionRoutes);
app.use('/api/options', optionRoutes);

// Database connection
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.DATABASE_URL || 'mongodb://localhost:27017/english_learning';

mongoose.connect(MONGODB_URI)
  .then(() => {
    console.log('✅ KẾT NỐI MONGODB QUA MONGOOSE THÀNH CÔNG!');
    app.listen(PORT, () => {
      console.log(`🚀 Server đang chạy trên port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error('❌ KẾT NỐI MONGODB THẤT BẠI:', error.message);
    process.exit(1);
  });

export { app };
