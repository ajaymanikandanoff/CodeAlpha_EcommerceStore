import type { Request, Response } from 'express';
import { Coupon } from '../models/Coupon.js';
import { AppError, asyncHandler } from '../utils/errors.js';
import { asString, parseObjectId } from '../utils/query.js';

const computeDiscount = (coupon: any, subtotal: number) => {
  if (!coupon.isActive) throw new AppError(400, 'Coupon is not active');
  if (coupon.expiresAt && new Date(coupon.expiresAt).getTime() < Date.now()) throw new AppError(400, 'Coupon has expired');
  if (coupon.usageLimit != null && coupon.usedCount >= coupon.usageLimit) throw new AppError(400, 'Coupon usage limit reached');
  if (coupon.minOrder && subtotal < coupon.minOrder) throw new AppError(400, `Minimum order is ${coupon.minOrder}`);
  let discount = coupon.discountType === 'percent' ? (subtotal * coupon.value) / 100 : coupon.value;
  if (coupon.maxDiscount != null) discount = Math.min(discount, coupon.maxDiscount);
  discount = Math.min(discount, subtotal);
  return Math.round(discount * 100) / 100;
};

export const listCoupons = asyncHandler(async (_req: Request, res: Response) => {
  const items = await Coupon.find().sort({ createdAt: -1 });
  res.json({ items });
});

export const createCoupon = asyncHandler(async (req: Request, res: Response) => {
  const data = { ...req.body, code: String(req.body.code).toUpperCase().trim() };
  if (data.expiresAt) data.expiresAt = new Date(data.expiresAt);
  const coupon = await Coupon.create(data);
  res.status(201).json({ success: true, coupon });
});

export const updateCoupon = asyncHandler(async (req: Request, res: Response) => {
  const id = asString(req.params.id as any);
  parseObjectId(id, 'coupon ID');
  const coupon = await Coupon.findById(id);
  if (!coupon) throw new AppError(404, 'Coupon not found');
  const data = { ...req.body };
  if (data.code) data.code = String(data.code).toUpperCase().trim();
  if (data.expiresAt) data.expiresAt = new Date(data.expiresAt);
  Object.assign(coupon, data);
  await coupon.save();
  res.json({ success: true, coupon });
});

export const deleteCoupon = asyncHandler(async (req: Request, res: Response) => {
  const id = asString(req.params.id as any);
  parseObjectId(id, 'coupon ID');
  const coupon = await Coupon.findByIdAndDelete(id);
  if (!coupon) throw new AppError(404, 'Coupon not found');
  res.json({ success: true, message: 'Coupon deleted' });
});

export const validateCoupon = asyncHandler(async (req: Request, res: Response) => {
  const code = String(req.body.code).toUpperCase().trim();
  const subtotal = Number(req.body.subtotal);
  const coupon = await Coupon.findOne({ code });
  if (!coupon) throw new AppError(404, 'Invalid coupon code');
  const discount = computeDiscount(coupon, subtotal);
  const total = Math.max(0, Math.round((subtotal - discount) * 100) / 100);
  res.json({ coupon, discount, total });
});

export { computeDiscount };
