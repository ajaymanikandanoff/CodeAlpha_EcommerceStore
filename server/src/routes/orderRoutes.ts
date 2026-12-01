import { Router } from 'express';
import { createOrder, getMyOrders, getOrderById, trackOrder, updateOrderStatus } from '../controllers/orderController.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createOrderSchema, orderStatusSchema } from '../validators/order.js';

const router = Router();
router.get('/:id/track', trackOrder);
router.use(requireAuth);
router.post('/', validate(createOrderSchema), createOrder);
router.get('/', getMyOrders);
router.get('/:id', getOrderById);
router.put('/:id/status', requireAdmin, validate(orderStatusSchema), updateOrderStatus);
export default router;
