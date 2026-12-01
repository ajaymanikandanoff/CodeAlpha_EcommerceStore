import type { Request, Response } from 'express';
import mongoose from 'mongoose';
import { Product } from '../models/Product.js';
import { Review } from '../models/Review.js';
import { AppError, asyncHandler } from '../utils/errors.js';
import { asString, getPagination, parseObjectId } from '../utils/query.js';

const resolveProduct = async (id: string) => {
  if (mongoose.isValidObjectId(id)) {
    const p = await Product.findById(id);
    if (p) return p;
  }
  return Product.findOne({ slug: id });
};

export const recomputeProductRating = async (productId: mongoose.Types.ObjectId) => {
  const stats = await Review.aggregate([
    { $match: { product: productId } },
    { $group: { _id: '$product', averageRating: { $avg: '$rating' }, reviewCount: { $sum: 1 } } },
  ]);
  const { averageRating = 0, reviewCount = 0 } = stats[0] || {};
  await Product.findByIdAndUpdate(productId, {
    averageRating: Math.round(averageRating * 10) / 10,
    reviewCount,
    numReviews: reviewCount,
  });
};

export const listReviews = asyncHandler(async (req: Request, res: Response) => {
  const product = await resolveProduct(asString(req.params.id as any));
  if (!product) throw new AppError(404, 'Product not found');
  const { page, limit, skip } = getPagination(req, { page: 1, limit: 10, max: 50 });
  const filter = { product: product._id };
  const [items, total] = await Promise.all([
    Review.find(filter).populate('user', 'name avatar').sort({ createdAt: -1 }).skip(skip).limit(limit),
    Review.countDocuments(filter),
  ]);
  res.json({ items, page, pages: Math.ceil(total / limit), total });
});

export const createReview = asyncHandler(async (req: Request, res: Response) => {
  const product = await resolveProduct(asString(req.params.id as any));
  if (!product) throw new AppError(404, 'Product not found');
  const existing = await Review.findOne({ product: product._id, user: req.user!._id });
  if (existing) throw new AppError(409, 'You have already reviewed this product');
  const review = await Review.create({ ...req.body, user: req.user!._id, product: product._id });
  await recomputeProductRating(product._id as mongoose.Types.ObjectId);
  await review.populate('user', 'name avatar');
  res.status(201).json({ review });
});

export const deleteReview = asyncHandler(async (req: Request, res: Response) => {
  const id = asString(req.params.id as any);
  parseObjectId(id, 'review ID');
  const review = await Review.findById(id);
  if (!review) throw new AppError(404, 'Review not found');
  const isOwner = String(review.user) === String(req.user!._id);
  const isAdmin = req.user!.role === 'admin';
  if (!isOwner && !isAdmin) throw new AppError(403, 'Not authorized to delete this review');
  await review.deleteOne();
  await recomputeProductRating(review.product as mongoose.Types.ObjectId);
  res.json({ success: true, message: 'Review deleted' });
});
