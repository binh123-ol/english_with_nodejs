import SubLesson from '../models/SubLesson.js';
import LessonMaterial from '../models/LessonMaterial.js';
import LessonExercise from '../models/LessonExercise.js';
import Lesson from '../models/Lesson.js';
import { v4 as uuidv4 } from 'uuid';
import mongoose from 'mongoose';

const getActualId = async (model, id, idField) => {
  if (mongoose.Types.ObjectId.isValid(id)) return id;
  const doc = await model.findOne({ [idField]: id });
  return doc ? doc._id : null;
};

// --- SubLessons ---

export const getSubLessons = async (req, res) => {
  try {
    const { id: lessonId } = req.params;
    const actualLessonId = await getActualId(Lesson, lessonId, 'lessonId');
    if (!actualLessonId) return res.status(404).json({ message: 'Lesson not found' });

    const subLessons = await SubLesson.find({ lesson: actualLessonId }).sort({ orderIndex: 1 });
    res.json(subLessons);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createSubLesson = async (req, res) => {
  try {
    const { id: lessonId } = req.params;
    const actualLessonId = await getActualId(Lesson, lessonId, 'lessonId');
    if (!actualLessonId) return res.status(404).json({ message: 'Lesson not found' });

    const subLesson = await SubLesson.create({
      ...req.body,
      lesson: actualLessonId,
      subLessonId: uuidv4()
    });
    res.status(201).json(subLesson);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// --- Materials ---

export const getMaterials = async (req, res) => {
  try {
    const { subLessonId } = req.params;
    const actualSubLessonId = await getActualId(SubLesson, subLessonId, 'subLessonId');
    if (!actualSubLessonId) return res.status(404).json({ message: 'SubLesson not found' });

    const materials = await LessonMaterial.find({ subLesson: actualSubLessonId }).sort({ orderIndex: 1 });
    res.json(materials);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createMaterial = async (req, res) => {
  try {
    const { subLessonId } = req.params;
    const actualSubLessonId = await getActualId(SubLesson, subLessonId, 'subLessonId');
    if (!actualSubLessonId) return res.status(404).json({ message: 'SubLesson not found' });

    let materialData = req.body;
    if (req.body.material) {
        materialData = JSON.parse(req.body.material);
    }
    
    const newMaterial = {
      ...materialData,
      subLesson: actualSubLessonId,
      materialId: uuidv4()
    };

    if (req.file) {
      newMaterial.fileUrl = `/api/files/${req.file.filename}`;
      newMaterial.fileName = req.file.originalname;
      newMaterial.contentType = req.file.mimetype;
    }

    const material = await LessonMaterial.create(newMaterial);
    res.status(201).json(material);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateMaterial = async (req, res) => {
    try {
        const { materialId } = req.params;
        const actualMaterialId = await getActualId(LessonMaterial, materialId, 'materialId');
        if (!actualMaterialId) return res.status(404).json({ message: 'Material not found' });

        let materialData = req.body;
        if (req.body.material) {
            materialData = JSON.parse(req.body.material);
        }

        if (req.file) {
            materialData.fileUrl = `/api/files/${req.file.filename}`;
            materialData.fileName = req.file.originalname;
            materialData.contentType = req.file.mimetype;
        }

        const material = await LessonMaterial.findByIdAndUpdate(actualMaterialId, materialData, { new: true });
        res.json(material);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const deleteMaterial = async (req, res) => {
    try {
        const { materialId } = req.params;
        const actualMaterialId = await getActualId(LessonMaterial, materialId, 'materialId');
        if (!actualMaterialId) return res.status(404).json({ message: 'Material not found' });

        await LessonMaterial.findByIdAndDelete(actualMaterialId);
        res.json({ message: 'Material deleted' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// --- Exercises ---

export const getExercises = async (req, res) => {
  try {
    const { subLessonId } = req.params;
    const actualSubLessonId = await getActualId(SubLesson, subLessonId, 'subLessonId');
    if (!actualSubLessonId) return res.status(404).json({ message: 'SubLesson not found' });

    const exercises = await LessonExercise.find({ subLesson: actualSubLessonId }).sort({ orderIndex: 1 });
    res.json(exercises);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createExercise = async (req, res) => {
  try {
    const { subLessonId } = req.params;
    const actualSubLessonId = await getActualId(SubLesson, subLessonId, 'subLessonId');
    if (!actualSubLessonId) return res.status(404).json({ message: 'SubLesson not found' });

    const exercise = await LessonExercise.create({
      ...req.body,
      subLesson: actualSubLessonId,
      exerciseId: uuidv4()
    });
    res.status(201).json(exercise);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateExercise = async (req, res) => {
    try {
        const { exerciseId } = req.params;
        const actualExerciseId = await getActualId(LessonExercise, exerciseId, 'exerciseId');
        if (!actualExerciseId) return res.status(404).json({ message: 'Exercise not found' });

        const exercise = await LessonExercise.findByIdAndUpdate(actualExerciseId, req.body, { new: true });
        res.json(exercise);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const deleteExercise = async (req, res) => {
    try {
        const { exerciseId } = req.params;
        const actualExerciseId = await getActualId(LessonExercise, exerciseId, 'exerciseId');
        if (!actualExerciseId) return res.status(404).json({ message: 'Exercise not found' });

        await LessonExercise.findByIdAndDelete(actualExerciseId);
        res.json({ message: 'Exercise deleted' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
