import type { Request, Response } from 'express';
import mongoose from 'mongoose';
import { Order } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { User } from '../models/User.js';
import { asyncHandler } from '../utils/errors.js';
import { escapeRegex, getPagination } from '../utils/query.js';

export const getStats = asyncHandler(async (_req: Request, res: Response) => {
  const [productCount, userCount, orderAgg, lowStockCount, recentOrders, salesByMonth, topProducts] = await Promise.all([
    Product.countDocuments(),
    User.countDocuments(),
    Order.aggregate([
      { $group: { _id: null, totalRevenue: { $sum: '$total' }, totalOrders: { $sum: 1 }, totalSales: { $sum: '$total' } } },
    ]),
    Product.countDocuments({ stock: { $lte: 10 }, isActive: true }),
    Order.find().sort({ createdAt: -1 }).limit(8).populate('user', 'name email'),
    Order.aggregate([
      { $group: { _id: { y: { $year: '$createdAt' }, m: { $month: '$createdAt' } }, revenue: { $sum: '$total' }, orders: { $sum: 1 } } },
      { $sort: { '_id.y': 1, '_id.m': 1 } },
      { $limit: 12 },
    ]),
    Product.find({ isActive: true }).sort({ sold: -1, reviewCount: -1 }).limit(5).populate('category'),
  ]);

  const agg = orderAgg[0] || { totalRevenue: 0, totalOrders: 0, totalSales: 0 };
  const monthNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const salesChart = salesByMonth.map((m: any) => ({
    month: `${monthNames[m._id.m - 1]} ${m._id.y}`,
    revenue: Math.round(m.revenue * 100) / 100,
    orders: m.orders,
  }));

  res.json({
    totalRevenue: Math.round(agg.totalRevenue * 100) / 100,
    totalOrders: agg.totalOrders,
    totalProducts: productCount,
    totalUsers: userCount,
    totalSales: Math.round(agg.totalSales * 100) / 100,
    lowStockCount,
    recentOrders,
    salesChart,
    topProducts,
  });
});

export const getInventory = asyncHandler(async (req: Request, res: Response) => {
  const { page, limit, skip } = getPagination(req, { page: 1, limit: 20, max: 100 });
  const filter: any = {};
  if (req.query.lowStock === 'true') filter.stock = { $lte: 10 };
  const q = String(req.query.q || '').trim();
  if (q) {
    const rx = new RegExp(escapeRegex(q), 'i');
    filter.$or = [{ name: rx }, { brand: rx }, { slug: rx }];
  }
  const [items, total] = await Promise.all([
    Product.find(filter).populate('category').sort({ stock: 1, name: 1 }).skip(skip).limit(limit),
    Product.countDocuments(filter),
  ]);
  res.json({ items, page, pages: Math.max(1, Math.ceil(total / limit)), total });
});

export const getAllOrders = asyncHandler(async (req: Request, res: Response) => {
  const { page, limit, skip } = getPagination(req, { page: 1, limit: 20, max: 100 });
  const filter: any = {};
  if (req.query.status) filter.status = req.query.status;
  const q = String(req.query.q || '').trim();
  if (q) {
    const rx = new RegExp(escapeRegex(q), 'i');
    const or: any[] = [];
    if (mongoose.isValidObjectId(q)) or.push({ _id: q });
    const users = await User.find({ $or: [{ name: rx }, { email: rx }] }).select('_id');
    if (users.length) or.push({ user: { $in: users.map((u) => u._id) } });
    // orderNumber not in schema; id/name/email covers requested intent
    filter.$or = or.length ? or : [{ _id: null }];
  }
  const [items, total] = await Promise.all([
    Order.find(filter).populate('user', 'name email').sort({ createdAt: -1 }).skip(skip).limit(limit),
    Order.countDocuments(filter),
  ]);
  res.json({ items, page, pages: Math.max(1, Math.ceil(total / limit)), total });
});
