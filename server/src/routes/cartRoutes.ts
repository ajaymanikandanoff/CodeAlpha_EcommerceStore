import { Router } from 'express';
import { addToCart, clearCart, getCart, removeFromCart, updateCartItem } from '../controllers/cartController.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { cartAddSchema, cartUpdateSchema } from '../validators/cart.js';

const router = Router();
router.use(requireAuth);
router.get('/', getCart);
router.post('/', validate(cartAddSchema), addToCart);
router.put('/:productId', validate(cartUpdateSchema), updateCartItem);
router.delete('/:productId', removeFromCart);
router.delete('/', clearCart);
export default router;
