import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../config.js';

export const auth = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Missing Bearer token' });
  }
  const token = authHeader.slice(7);
  try {
    req.user = jwt.verify(token, JWT_SECRET, { algorithms: ['HS256'] });
    next();
  } catch (e) {
    res.status(401).json({ 
      error: e.name === 'TokenExpiredError' ? 'Token expired. Login again.' : 'Invalid token' 
    });
  }
};