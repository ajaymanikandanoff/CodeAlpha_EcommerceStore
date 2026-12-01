import { Router } from 'express';
import { deleteUser, listUsers, updateUser } from '../controllers/userController.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth, requireAdmin);
router.get('/', listUsers);
router.put('/:id', updateUser);
router.delete('/:id', deleteUser);
export default router;
