import type { Request, Response } from 'express';
import { User } from '../models/User.js';
import { AppError, asyncHandler } from '../utils/errors.js';
import { asString, parseObjectId } from '../utils/query.js';

export const listUsers = asyncHandler(async (_req: Request, res: Response) => {
  const users = await User.find().sort({ createdAt: -1 });
  res.json({ items: users.map((u) => ({ ...u.toSafeObject(), isBlocked: u.isBlocked, createdAt: u.createdAt })) });
});

export const updateUser = asyncHandler(async (req: Request, res: Response) => {
  const id = asString(req.params.id as any);
  parseObjectId(id, 'user ID');
  const user = await User.findById(id);
  if (!user) throw new AppError(404, 'User not found');
  const { role, isBlocked } = req.body;
  if (role !== undefined) {
    if (!['user', 'admin'].includes(role)) throw new AppError(400, 'Invalid role');
    user.role = role;
  }
  if (isBlocked !== undefined) user.isBlocked = Boolean(isBlocked);
  await user.save();
  res.json({ user: { ...user.toSafeObject(), isBlocked: user.isBlocked } });
});

export const deleteUser = asyncHandler(async (req: Request, res: Response) => {
  const id = asString(req.params.id as any);
  parseObjectId(id, 'user ID');
  if (String(req.user!._id) === id) throw new AppError(400, 'Cannot delete your own account');
  const user = await User.findByIdAndDelete(id);
  if (!user) throw new AppError(404, 'User not found');
  res.json({ success: true, message: 'User deleted' });
});
