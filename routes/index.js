import express from 'express';
import { register, login, logout, me } from '../controllers/auth.js';
import { getProfile, getContact } from '../controllers/profile.js';
import { getJobs, createJob, deleteJob } from '../controllers/jobs.js';
import { sendMessage } from '../controllers/message.js';
import { downloadResume } from '../controllers/resume.js';
import { auth } from '../middleware/auth.js';
import mongoose from 'mongoose';

const router = express.Router();

// Health check endpoint
router.get('/health', async (req, res) => {
  const dbState = mongoose.connection.readyState; // 0=disconnected, 1=connected, 2=connecting, 3=disconnecting
  const dbStatus = ['disconnected', 'connected', 'connecting', 'disconnecting'][dbState] || 'unknown';
  
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    database: dbStatus,
    env: process.env.NODE_ENV || 'development'
  });
});

// Auth routes (under /auth)
router.post('/auth/register', register);
router.post('/auth/login', login);
router.post('/auth/logout', logout);
router.get('/auth/me', auth, me);

// Profile routes
router.get('/profile', getProfile);
router.get('/contact', auth, getContact);

// Jobs routes
router.get('/jobs', getJobs);
router.post('/jobs', auth, createJob);
router.delete('/jobs/:id', auth, deleteJob);

// Message route
router.post('/message', auth, sendMessage);

// Resume route (protected)
router.get('/resume', auth, downloadResume);

export default router;