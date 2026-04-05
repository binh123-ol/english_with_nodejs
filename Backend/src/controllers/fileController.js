import UserRecording from '../models/UserRecording.js';
import User from '../models/User.js';
import { v4 as uuidv4 } from 'uuid';
import path from 'path';
import fs from 'fs';

export const uploadFile = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'No file uploaded' });
  }

  const fileUrl = `/api/files/${req.file.filename}`;
  res.status(201).json({
    url: fileUrl,
    filename: req.file.filename
  });
};

export const uploadRecording = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No audio file uploaded' });
    }

    const type = req.body.type || req.query.type;
    const referenceId = req.body.referenceId || req.query.referenceId;
    const userId = req.user._id;

    const recording = await UserRecording.create({
      recordingId: uuidv4(),
      user: userId,
      audioData: req.file.buffer, // Buffer from multer memoryStorage
      contentType: req.file.mimetype || 'audio/webm',
      recordingType: type,
      referenceId: referenceId,
    });

    res.status(201).json({
      url: `/api/files/recordings/${recording._id}`,
      recordingId: recording._id
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getRecording = async (req, res) => {
  try {
    const recording = await UserRecording.findById(req.params.id);
    if (!recording) return res.status(404).json({ message: 'Recording not found' });

    res.set('Content-Type', recording.contentType);
    res.send(recording.audioData);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
