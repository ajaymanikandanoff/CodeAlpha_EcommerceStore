import type { Request, Response } from 'express';
import { User } from '../models/User.js';
import { AppError, asyncHandler } from '../utils/errors.js';
import { signToken } from '../utils/jwt.js';

const userPayload = (user: any) => user.toSafeObject();

export const register = asyncHandler(async (req: Request, res: Response) => {
  const { name, email, password } = req.body;
  const exists = await User.findOne({ email: email.toLowerCase() });
  if (exists) throw new AppError(409, 'Email already registered');
  const user = await User.create({ name, email, password });
  const token = signToken({ id: String(user._id), role: user.role });
  res.status(201).json({ token, user: userPayload(user) });
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !(await user.comparePassword(password))) throw new AppError(401, 'Invalid credentials');
  if (user.isBlocked) throw new AppError(403, 'Account is blocked');
  const token = signToken({ id: String(user._id), role: user.role });
  res.json({ token, user: userPayload(user) });
});

export const me = asyncHandler(async (req: Request, res: Response) => {
  res.json({ user: userPayload(req.user!) });
});

export const updateProfile = asyncHandler(async (req: Request, res: Response) => {
  const { name, email, phone, avatar } = req.body;
  const user = req.user!;
  if (email && email.toLowerCase() !== user.email) {
    const exists = await User.findOne({ email: email.toLowerCase(), _id: { $ne: user._id } });
    if (exists) throw new AppError(409, 'Email already in use');
    user.email = email.toLowerCase();
  }
  if (name !== undefined) user.name = name;
  if (phone !== undefined) user.phone = phone ?? '';
  if (avatar !== undefined) user.avatar = avatar ?? '';
  await user.save();
  res.json({ user: userPayload(user) });
});

export const updatePassword = asyncHandler(async (req: Request, res: Response) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user!._id).select('+password');
  if (!user) throw new AppError(404, 'User not found');
  if (!(await user.comparePassword(currentPassword))) throw new AppError(400, 'Current password is incorrect');
  user.password = newPassword;
  await user.save();
  res.json({ success: true });
});
