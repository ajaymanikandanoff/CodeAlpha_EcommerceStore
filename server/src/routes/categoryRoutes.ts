import { Router } from 'express';
import { createCategory, deleteCategory, listCategories, updateCategory } from '../controllers/categoryController.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { categorySchema, categoryUpdateSchema } from '../validators/category.js';

const router = Router();
router.get('/', listCategories);
router.post('/', requireAuth, requireAdmin, validate(categorySchema), createCategory);
router.put('/:id', requireAuth, requireAdmin, validate(categoryUpdateSchema), updateCategory);
router.delete('/:id', requireAuth, requireAdmin, deleteCategory);
export default router;
