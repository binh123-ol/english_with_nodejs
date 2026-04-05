import express from 'express';
import multer from 'multer';
import path from 'path';
import { uploadFile, uploadRecording, getRecording } from '../controllers/fileController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = express.Router();

// Configuration for local disk storage (general files like avatars)
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});

const uploadLocal = multer({ storage });

// Configuration for memory storage (for recordings stored in DB)
const storageMemory = multer.memoryStorage();
const uploadMemory = multer({ storage: storageMemory });

router.post('/upload', protect, uploadLocal.single('file'), uploadFile);
router.post('/upload/recording', protect, uploadMemory.single('file'), uploadRecording);
router.get('/recordings/:id', getRecording);

export default router;
