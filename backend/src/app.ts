import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import multer from 'multer';
import * as path from 'path';
import * as fs from 'fs';

// Load environment variables
dotenv.config();

import { login } from './controllers/authController';
import { getSubmissions, createSubmission } from './controllers/submissionController';
import { authMiddleware } from './middleware/authMiddleware';
import { errorHandler } from './middleware/errorHandler';

const app = express();
const PORT = process.env.PORT || 5000;

// Express Configuration & Security Middleware
app.use(helmet());
app.use(cors({
  origin: '*', // Allow connections from Vite frontend development port
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Dynamically ensure uploads folder exists on startup
const UPLOADS_DIR = path.join(__dirname, '../uploads');
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  console.log(`[Startup]: Uploads directory created at: ${UPLOADS_DIR}`);
}

// Multer Storage Configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (req, file, cb) => {
    // Unique file name to prevent collision
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
  },
});

// Enforce 10MB size limit and restrict file types (.pdf, .doc, .docx)
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB in bytes
  fileFilter: (req, file, cb) => {
    const allowedExtensions = ['.pdf', '.doc', '.docx'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedExtensions.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file format. Only .pdf, .doc, and .docx files are allowed.'));
    }
  },
});

// Serve uploaded resumes statically (optional, protected in production if needed)
app.use('/uploads', authMiddleware, express.static(UPLOADS_DIR));

// ==========================================
// API Routes
// ==========================================

// Authentication route
app.post('/api/auth/login', login);

// Submissions history list (JWT protected)
app.get('/api/submissions', authMiddleware, getSubmissions);

// Candidate application complete submission (JWT protected + Resume parser)
app.post(
  '/api/submissions',
  authMiddleware,
  (req, res, next) => {
    // Handle Multer upload errors gracefully
    upload.single('resume')(req, res, (err) => {
      if (err) {
        return res.status(400).json({ error: err.message });
      }
      next();
    });
  },
  createSubmission
);

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'healthy', timestamp: new Date() });
});

// Centralized error handling middleware
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
  console.log(`[Express Server]: Server running on http://localhost:${PORT}`);
  console.log(`[Express Server]: Zoho Mock Sync: ${process.env.MOCK_ZOHO === 'true' ? 'ENABLED (MOCKED)' : 'DISABLED (LIVE)'}`);
});
