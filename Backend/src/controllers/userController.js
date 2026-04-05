import User from '../models/User.js';
import bcrypt from 'bcryptjs';

export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-hashedPassword').populate('roles');
    const transformedUsers = users.map(user => {
      const u = user.toObject();
      if (u.roles) u.roles = u.roles.map(r => r.name);
      u.userId = u._id.toString(); // Add userId for frontend
      return u;
    });
    res.json(transformedUsers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-hashedPassword').populate('roles');
    if (!user) return res.status(404).json({ message: 'User not found' });
    
    const userData = user.toObject();
    if (userData.roles) userData.roles = userData.roles.map(r => r.name);
    userData.userId = userData._id.toString(); // Add userId for frontend
    
    res.json(userData);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateUser = async (req, res) => {
  try {
    const { username, email, fullName, currentLevel, levelTarget, bio, avatarUrl, roles } = req.body;
    const user = await User.findById(req.params.id);

    if (!user) return res.status(404).json({ message: 'User not found' });

    user.username = username || user.username;
    user.email = email || user.email;
    user.fullName = fullName || user.fullName;
    user.currentLevel = currentLevel !== undefined ? currentLevel : user.currentLevel;
    user.levelTarget = levelTarget !== undefined ? levelTarget : user.levelTarget;
    user.bio = bio || user.bio;
    user.avatarUrl = avatarUrl || user.avatarUrl;

    if (roles && Array.isArray(roles)) {
      const Role = (await import('../models/Role.js')).default;
      const foundRoles = await Role.find({ name: { $in: roles } });
      user.roles = foundRoles.map(r => r._id);
    }

    const updatedUser = await user.save();
    await updatedUser.populate('roles');
    
    const userData = updatedUser.toObject();
    delete userData.hashedPassword;
    if (userData.roles) userData.roles = userData.roles.map(r => r.name);
    
    res.json(userData);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
