import Visitor from '../models/visitor.js';
import Profile from '../models/profile.js';
import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../config.js';

export const register = async (req, res) => {
  const { name, phone } = req.body;
  if (!name || !phone) {
    return res.status(400).json({ error: 'Name and phone required' });
  }

  let visitor = await Visitor.findOne({ phone });
  if (!visitor) {
    visitor = await Visitor.create({ name, phone });
  }

  const token = jwt.sign({ name: visitor.name, phone: visitor.phone }, JWT_SECRET, { 
    algorithm: 'HS256',
    expiresIn: '15m' 
  });

  res.json({ 
    token_type: 'Bearer',
    access_token: token,
    expires_in: 900,
    isNew: !visitor.createdAt || visitor.createdAt.getTime() === Date.now(),
    user: { name: visitor.name, phone: visitor.phone }
  });
};

export const login = async (req, res) => {
  const { name, phone } = req.body;
  if (!name || !phone) {
    return res.status(400).json({ error: 'Name and phone required' });
  }

  let visitor = await Visitor.findOne({ phone });
  if (!visitor) {
    visitor = await Visitor.create({ name, phone });
  }

  const token = jwt.sign({ name: visitor.name, phone: visitor.phone }, JWT_SECRET, { 
    algorithm: 'HS256',
    expiresIn: '15m' 
  });

  res.json({ 
    token_type: 'Bearer', 
    access_token: token, 
    expires_in: 900,
    isNew: !visitor.createdAt || visitor.createdAt.getTime() === Date.now(),
    user: { name: visitor.name, phone: visitor.phone }
  });
};

export const me = async (req, res) => {
  // req.user is set by auth middleware
  const { name, phone } = req.user;
  res.json({ name, phone });
};

export const logout = async (req, res) => {
  res.json({ message: 'Logged out' });
};