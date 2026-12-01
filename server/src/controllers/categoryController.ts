import type { Request, Response } from 'express';
import { Category } from '../models/Category.js';
import { Product } from '../models/Product.js';
import { AppError, asyncHandler } from '../utils/errors.js';
import { asString, parseObjectId } from '../utils/query.js';

export const listCategories = asyncHandler(async (_req: Request, res: Response) => {
  const categories = await Category.find().sort({ name: 1 }).lean();
  const counts = await Product.aggregate([{ $match: { isActive: true } }, { $group: { _id: '$category', count: { $sum: 1 } } }]);
  const countMap = new Map(counts.map((c) => [String(c._id), c.count]));
  const items = categories.map((c: any) => ({ ...c, id: String(c._id), productCount: countMap.get(String(c._id)) || 0 }));
  res.json({ items });
});

export const createCategory = asyncHandler(async (req: Request, res: Response) => {
  const category = await Category.create(req.body);
  res.status(201).json({ success: true, category });
});

export const updateCategory = asyncHandler(async (req: Request, res: Response) => {
  const id = asString(req.params.id as any);
  parseObjectId(id, 'category ID');
  const category = await Category.findById(id);
  if (!category) throw new AppError(404, 'Category not found');
  Object.assign(category, req.body);
  await category.save();
  res.json({ success: true, category });
});

export const deleteCategory = asyncHandler(async (req: Request, res: Response) => {
  const id = asString(req.params.id as any);
  parseObjectId(id, 'category ID');
  const used = await Product.exists({ category: id });
  if (used) throw new AppError(400, 'Cannot delete category with products');
  const category = await Category.findByIdAndDelete(id);
  if (!category) throw new AppError(404, 'Category not found');
  res.json({ success: true, message: 'Category deleted' });
});
