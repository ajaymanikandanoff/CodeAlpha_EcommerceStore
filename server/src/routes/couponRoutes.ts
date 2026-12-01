import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { createCoupon, deleteCoupon, listCoupons, updateCoupon, validateCoupon } from '../controllers/couponController.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { couponSchema, couponUpdateSchema, couponValidateSchema } from '../validators/coupon.js';

const router = Router();
const couponLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 40, standardHeaders: true, legacyHeaders: false, message: { success: false, message: 'Too many requests, please try again later' } });

router.get('/', requireAuth, requireAdmin, listCoupons);
router.post('/', requireAuth, requireAdmin, validate(couponSchema), createCoupon);
router.put('/:id', requireAuth, requireAdmin, validate(couponUpdateSchema), updateCoupon);
router.delete('/:id', requireAuth, requireAdmin, deleteCoupon);
router.post('/validate', couponLimiter, validate(couponValidateSchema), validateCoupon);
export default router;
