import type { Request, Response } from 'express';
import mongoose from 'mongoose';
import { Category } from '../models/Category.js';
import { Product } from '../models/Product.js';
import { AppError, asyncHandler } from '../utils/errors.js';
import { asString, escapeRegex, getPagination, parseObjectId } from '../utils/query.js';

const shapeProduct = (p: any) => {
  const obj = p.toObject ? p.toObject({ virtuals: false }) : p;
  return {
    ...obj,
    id: String(obj._id),
    numReviews: obj.numReviews ?? obj.reviewCount ?? 0,
  };
};

export const listProducts = asyncHandler(async (req: Request, res: Response) => {
  const { page, limit, skip } = getPagination(req);
  const { q, category, categorySlug, minPrice, maxPrice, sort, rating, inStock } = req.query as Record<string, string>;
  const filter: any = { isActive: true };

  if (q) {
    const rx = new RegExp(escapeRegex(q), 'i');
    filter.$or = [{ name: rx }, { description: rx }, { shortDescription: rx }, { brand: rx }, { tags: rx }];
  }
  if (category && mongoose.isValidObjectId(category)) filter.category = category;
  if (categorySlug) {
    const cat = await Category.findOne({ slug: categorySlug });
    if (cat) filter.category = cat._id;
    else return res.json({ items: [], page, pages: 1, total: 0 });
  }
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }
  if (rating) filter.averageRating = { $gte: Number(rating) };
  if (inStock === 'true') filter.stock = { $gt: 0 };

  const sortMap: Record<string, any> = {
    featured: { isFeatured: -1, createdAt: -1 },
    newest: { createdAt: -1 },
    'price-asc': { price: 1, createdAt: -1 },
    'price-desc': { price: -1, createdAt: -1 },
    rating: { averageRating: -1, reviewCount: -1 },
    popular: { sold: -1, reviewCount: -1 },
  };
  const sortBy = sortMap[sort] || sortMap.featured;

  const [items, total] = await Promise.all([
    Product.find(filter).populate('category').sort(sortBy).skip(skip).limit(limit),
    Product.countDocuments(filter),
  ]);
  res.json({ items: items.map(shapeProduct), page, pages: Math.max(1, Math.ceil(total / limit)), total });
});

export const suggestions = asyncHandler(async (req: Request, res: Response) => {
  const q = String(req.query.q || '').trim();
  if (!q) return res.json({ items: [] });
  const rx = new RegExp(escapeRegex(q), 'i');
  const items = await Product.find({ isActive: true, $or: [{ name: rx }, { brand: rx }, { tags: rx }] })
    .select('_id name slug images price')
    .limit(8);
  res.json({ items });
});

export const getBySlug = asyncHandler(async (req: Request, res: Response) => {
  const product = await Product.findOne({ slug: req.params.slug }).populate('category');
  if (!product) throw new AppError(404, 'Product not found');
  res.json(shapeProduct(product));
});

export const getRelated = asyncHandler(async (req: Request, res: Response) => {
  const idOrSlug = req.params.id;
  const base = mongoose.isValidObjectId(idOrSlug)
    ? await Product.findById(idOrSlug)
    : await Product.findOne({ slug: idOrSlug });
  if (!base) throw new AppError(404, 'Product not found');
  const items = await Product.find({
    _id: { $ne: base._id },
    isActive: true,
    category: base.category,
  }).populate('category').limit(8);
  res.json({ items: items.map(shapeProduct) });
});

export const createProduct = asyncHandler(async (req: Request, res: Response) => {
  parseObjectId(req.body.category, 'category ID');
  const cat = await Category.findById(req.body.category);
  if (!cat) throw new AppError(400, 'Category not found');
  const product = await Product.create(req.body);
  await product.populate('category');
  res.status(201).json({ success: true, product: shapeProduct(product) });
});

export const updateProduct = asyncHandler(async (req: Request, res: Response) => {
  parseObjectId(asString(req.params.id as any), 'product ID'); const id = asString(req.params.id as any);
  if (req.body.category) {
    parseObjectId(req.body.category, 'category ID');
    const cat = await Category.findById(req.body.category);
    if (!cat) throw new AppError(400, 'Category not found');
  }
  const product = await Product.findById(id);
  if (!product) throw new AppError(404, 'Product not found');
  Object.assign(product, req.body);
  await product.save();
  await product.populate('category');
  res.json({ success: true, product: shapeProduct(product) });
});

export const deleteProduct = asyncHandler(async (req: Request, res: Response) => {
  parseObjectId(asString(req.params.id as any), 'product ID'); const id = asString(req.params.id as any);
  const product = await Product.findByIdAndDelete(id);
  if (!product) throw new AppError(404, 'Product not found');
  res.json({ success: true, message: 'Product deleted' });
});


