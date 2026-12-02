import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import path from 'path';
import { fileURLToPath } from 'url';
import routes from './routes/index.js';
import { MONGO_URI, PORT, TRUST_PROXY } from './config.js';
import { startHealthMonitor } from './cron/health.js';
const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.join(__dirname, 'public');

// Must be set before any middleware that reads req.ip (e.g. rate limiting).
app.set('trust proxy', TRUST_PROXY);

app.use(express.json());

startHealthMonitor();
app.use(
  helmet({
    // helmet's default CSP can block inline scripts/styles in a portfolio page
    contentSecurityPolicy: false,
  })
);
app.use(cors({ origin: true, credentials: true }));
app.use(
  rateLimit({
    windowMs: 60_000,
    max: 60,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
  })
);

// API routes
app.use('/api', routes);

// Static files (assets only — no implicit index.html at "/")
app.use(express.static(publicDir, { index: false }));

app.get('/', (req, res) => {
  res.status(200).type('text/plain').send('Mfest API Server is running');
});


// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log('Connected to MongoDB');
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err);
  });