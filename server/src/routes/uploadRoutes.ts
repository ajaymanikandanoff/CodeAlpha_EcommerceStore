import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { Router } from 'express';
import multer from 'multer';
import { requireAdmin, requireAuth } from '../middleware/auth.js';
import { uploadImage } from '../controllers/uploadController.js';
import { config } from '../config.js';
import { AppError } from '../utils/errors.js';

const uploadDir = path.resolve('uploads');
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase() || '.jpg';
    cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`);
  },
});

const fileFilter: multer.Options['fileFilter'] = (_req, file, cb) => {
  if (!file.mimetype.startsWith('image/')) return cb(new AppError(400, 'Only image uploads are allowed'));
  cb(null, true);
};

const upload = multer({ storage, fileFilter, limits: { fileSize: config.maxImageSize } });
const router = Router();
router.post('/', requireAuth, requireAdmin, upload.single('image'), uploadImage);
export default router;
