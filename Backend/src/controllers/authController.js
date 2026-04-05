import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Role from '../models/Role.js'; // Import Role model

const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET || 'fallback_secret', {
    expiresIn: '30d',
  });
};

export const registerUser = async (req, res) => {
  const { username, email, password } = req.body;

  try {
    if (!username || !email || !password) {
      res.status(400).json({ message: 'Vui lòng điền đầy đủ thông tin' });
      return;
    }

    // Check if user exists
    const userExists = await User.findOne({ email });

    if (userExists) {
      res.status(400).json({ message: 'Email đã tồn tại' });
      return;
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Get default role (ROLE_USER)
    let userRole = await Role.findOne({ name: 'ROLE_USER' });

    // If roles haven't been seeded yet, fallback to empty or create it if needed
    // (Though we just seeded it, it's good practice to handle this).
    const roles = userRole ? [userRole._id] : [];

    // Create user with default role
    const user = await User.create({
      username,
      email,
      hashedPassword,
      roles: roles
    });

    if (user) {
      // Re-query to populate roles
      const populatedUser = await User.findById(user._id).populate('roles');
      const userData = populatedUser.toObject();
      delete userData.hashedPassword;

      // Transform roles to string array
      if (userData.roles) {
        userData.roles = userData.roles.map(r => typeof r === 'object' ? r.name : r);
      }

      // Ensure userId exists for Frontend
      if (!userData.userId) {
        userData.userId = populatedUser._id.toString();
      }

      res.status(201).json({
        ...userData,
        id: populatedUser._id,
        token: generateToken(populatedUser._id),
      });
    } else {
      res.status(400).json({ message: 'Dữ liệu không hợp lệ' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

export const loginUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email }).populate('roles');

    if (user && (await bcrypt.compare(password, user.hashedPassword))) {
      const userData = user.toObject();
      delete userData.hashedPassword;

      // Transform roles to string array
      if (userData.roles) {
        userData.roles = userData.roles.map(r => typeof r === 'object' ? r.name : r);
      }

      // Ensure userId exists for Frontend
      if (!userData.userId) {
        userData.userId = user._id.toString();
      }

      return res.json({
        ...userData,
        id: user._id,
        token: generateToken(user._id),
      });
    } else {
      return res.status(401).json({ message: 'Email hoặc mật khẩu không chính xác' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Lỗi server' });
  }
};
