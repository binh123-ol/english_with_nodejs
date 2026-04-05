import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret');
      const user = await User.findById(decoded.id).select('-hashedPassword').populate('roles');
      
      if (!user) {
        return res.status(401).json({ message: 'Người dùng không tồn tại' });
      }

      req.user = user;
      return next();
    } catch (error) {
      console.error('JWT Error:', error.message);
      return res.status(401).json({ message: 'Token không hợp lệ hoặc đã hết hạn' });
    }
  }

  if (!token) {
    return res.status(401).json({ message: 'Không tìm thấy token xác thực' });
  }
};

export const adminOnly = (req, res, next) => {
  if (req.user && req.user.roles && req.user.roles.some(role => role.name === 'ROLE_ADMIN')) {
    next();
  } else {
    res.status(403).json({ message: 'Chỉ Admin mới có quyền thực hiện hành động này' });
  }
};
