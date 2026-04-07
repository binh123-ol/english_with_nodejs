import express from 'express';
import multer from 'multer';
import {
  getMaterials,
  createMaterial,
  updateMaterial,
  deleteMaterial,
  getExercises,
  createExercise,
  updateExercise,
  deleteExercise
} from '../controllers/subLessonController.js';
import { protect, adminOnly } from '../middlewares/authMiddleware.js';

const router = express.Router();

// Configuration for local disk storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});
const uploadLocal = multer({ storage });

// Materials
router.get('/:subLessonId/materials', protect, getMaterials);
router.post('/:subLessonId/materials', protect, adminOnly, uploadLocal.single('file'), createMaterial);
router.put('/materials/:materialId', protect, adminOnly, uploadLocal.single('file'), updateMaterial);
router.delete('/materials/:materialId', protect, adminOnly, deleteMaterial);

// Exercises 
router.get('/:subLessonId/exercises', protect, getExercises);
router.post('/:subLessonId/exercises', protect, adminOnly, createExercise);
router.put('/exercises/:exerciseId', protect, adminOnly, updateExercise);
router.delete('/exercises/:exerciseId', protect, adminOnly, deleteExercise);

export default router;
