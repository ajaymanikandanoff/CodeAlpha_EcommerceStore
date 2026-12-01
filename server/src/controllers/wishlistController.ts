import type { Request, Response } from 'express';
import { Product } from '../models/Product.js';
import { User } from '../models/User.js';
import { AppError, asyncHandler } from '../utils/errors.js';
import { asString, parseObjectId } from '../utils/query.js';

export const getWishlist = asyncHandler(async (req: Request, res: Response) => {
  const user = await User.findById(req.user!._id).populate({ path: 'wishlist', populate: { path: 'category' } });
  res.json({ items: user?.wishlist || [] });
});

export const toggleWishlist = asyncHandler(async (req: Request, res: Response) => {
  const productId = asString(req.params.productId as any);
  parseObjectId(productId, 'product ID');
  const product = await Product.findById(productId);
  if (!product) throw new AppError(404, 'Product not found');
  const user = await User.findById(req.user!._id);
  if (!user) throw new AppError(404, 'User not found');
  const idx = user.wishlist.findIndex((id: any) => String(id) === productId);
  let added = false;
  if (idx >= 0) user.wishlist.splice(idx, 1);
  else { user.wishlist.push(product._id as any); added = true; }
  await user.save();
  res.json({ items: user.wishlist.map((id: any) => String(id)), added });
});

export const removeFromWishlist = asyncHandler(async (req: Request, res: Response) => {
  const productId = asString(req.params.productId as any);
  parseObjectId(productId, 'product ID');
  const user = await User.findById(req.user!._id);
  if (!user) throw new AppError(404, 'User not found');
  user.wishlist = user.wishlist.filter((id: any) => String(id) !== productId) as any;
  await user.save();
  res.json({ items: user.wishlist.map((id: any) => String(id)) });
});
