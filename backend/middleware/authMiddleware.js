import jwt from 'jsonwebtoken';
import { storageHelper } from '../services/storageHelper.js';

export const protect = async (req, res, next) => {
  let token;

  // Check for "Bearer <token>" in Authorization header
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1];

      const secret = process.env.JWT_SECRET || 'tradex_jwt_secret_key_college_project_2026';
      const decoded = jwt.verify(token, secret);

      // Attach user document (excluding password) to request
      const user = await storageHelper.findUserById(decoded.id);
      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'User no longer exists. Please log in again.',
        });
      }

      req.user = user;
      next();
    } catch (error) {
      console.error('JWT verification failed:', error.message);
      return res.status(401).json({
        success: false,
        message: 'Not authorized. Invalid or expired token.',
      });
    }
  } else {
    return res.status(401).json({
      success: false,
      message: 'Not authorized. No authentication token provided.',
    });
  }
};
