import { Router } from 'express';
import { getAllOrders, getInventory, getStats } from '../controllers/adminController.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth, requireAdmin);
router.get('/stats', getStats);
router.get('/inventory', getInventory);
router.get('/orders', getAllOrders);
export default router;
