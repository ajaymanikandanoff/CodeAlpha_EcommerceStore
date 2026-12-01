import { Router } from 'express';
import { deleteReview } from '../controllers/reviewController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.delete('/:id', requireAuth, deleteReview);
export default router;
