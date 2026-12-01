import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { login, me, register, updatePassword, updateProfile } from '../controllers/authController.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { loginSchema, passwordSchema, profileSchema, registerSchema } from '../validators/auth.js';

const router = Router();
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 30, standardHeaders: true, legacyHeaders: false, message: { success: false, message: 'Too many requests, please try again later' } });

router.post('/register', authLimiter, validate(registerSchema), register);
router.post('/login', authLimiter, validate(loginSchema), login);
router.get('/me', requireAuth, me);
router.put('/profile', requireAuth, validate(profileSchema), updateProfile);
router.put('/password', requireAuth, validate(passwordSchema), updatePassword);

export default router;
