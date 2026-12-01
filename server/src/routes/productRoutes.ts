import { Router } from 'express';
import { createProduct, deleteProduct, getBySlug, getRelated, listProducts, suggestions, updateProduct } from '../controllers/productController.js';
import { createReview, listReviews } from '../controllers/reviewController.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { productSchema, productUpdateSchema } from '../validators/product.js';
import { reviewSchema } from '../validators/review.js';

const router = Router();
router.get('/', listProducts);
router.get('/suggestions', suggestions);
router.get('/:id/related', getRelated);
router.get('/:id/reviews', listReviews);
router.post('/:id/reviews', requireAuth, validate(reviewSchema), createReview);
router.get('/:slug', getBySlug);
router.post('/', requireAuth, requireAdmin, validate(productSchema), createProduct);
router.put('/:id', requireAuth, requireAdmin, validate(productUpdateSchema), updateProduct);
router.delete('/:id', requireAuth, requireAdmin, deleteProduct);
export default router;
