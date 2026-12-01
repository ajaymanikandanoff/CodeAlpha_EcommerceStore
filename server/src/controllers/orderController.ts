import crypto from 'crypto';
import type { Request, Response } from 'express';
import mongoose from 'mongoose';
import { Cart } from '../models/Cart.js';
import { Coupon } from '../models/Coupon.js';
import { Order } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { AppError, asyncHandler } from '../utils/errors.js';
import { asString, getPagination, parseObjectId } from '../utils/query.js';
import { sendOrderConfirmation } from '../utils/email.js';
import { computeDiscount } from './couponController.js';

const round2 = (n: number) => Math.round(n * 100) / 100;

const normalizeTimeline = (timeline: any[] = []) =>
  timeline.map((t: any) => {
    const obj = t?.toObject ? t.toObject() : t;
    const date = obj.date || obj.at || new Date();
    return { ...obj, at: obj.at || date, date };
  });

const shapeOrder = (order: any) => {
  const obj = order?.toObject ? order.toObject() : order;
  return { ...obj, paymentMethod: obj.paymentMethod || obj.payment?.method || 'cod', timeline: normalizeTimeline(obj.timeline || []) };
};

export const createOrder = asyncHandler(async (req: Request, res: Response) => {
  const { items, shippingAddress, paymentMethod, couponCode } = req.body;
  if (!Array.isArray(items) || items.length === 0) throw new AppError(400, 'Order items required');

  // Validate ids and load products
  const ids = items.map((i: any) => {
    parseObjectId(i.productId, 'product ID');
    return i.productId;
  });
  const products = await Product.find({ _id: { $in: ids } });
  const map = new Map(products.map((p) => [String(p._id), p]));
  for (const i of items) {
    const p = map.get(String(i.productId));
    if (!p || !p.isActive) throw new AppError(400, `Product unavailable: ${i.productId}`);
    if (p.stock < i.quantity) throw new AppError(400, `Insufficient stock for ${p.name}`);
  }

  const orderItems = items.map((i: any) => {
    const p = map.get(String(i.productId))!;
    return { product: p._id, name: p.name, image: p.images?.[0] || '', price: p.price, quantity: i.quantity };
  });
  const subtotal = round2(orderItems.reduce((s: number, i: any) => s + i.price * i.quantity, 0));
  const tax = round2(subtotal * 0.08);
  const shipping = subtotal >= 150 ? 0 : 12;

  let discount = 0;
  let normalizedCoupon = '';
  let couponDoc: any = null;
  if (couponCode) {
    normalizedCoupon = String(couponCode).toUpperCase().trim();
    couponDoc = await Coupon.findOne({ code: normalizedCoupon });
    if (!couponDoc) throw new AppError(400, 'Invalid coupon code');
    discount = computeDiscount(couponDoc, subtotal);
  }
  const total = round2(Math.max(0, subtotal + tax + shipping - discount));

  // Stock decrement - check-and-set per product for safety
  for (const i of items) {
    const updated = await Product.findOneAndUpdate(
      { _id: i.productId, stock: { $gte: i.quantity } },
      { $inc: { stock: -i.quantity, sold: i.quantity } },
      { new: true }
    );
    if (!updated) throw new AppError(400, 'Stock changed; please retry');
  }
  if (couponDoc) {
    couponDoc.usedCount += 1;
    await couponDoc.save();
  }

  const payment = paymentMethod === 'card'
    ? { method: 'card', status: 'paid', transactionId: `txn_${crypto.randomBytes(8).toString('hex')}`, paidAt: new Date() }
    : { method: 'cod', status: 'pending', transactionId: '' };

  const now = new Date();
  const order = await Order.create({
    user: req.user!._id,
    items: orderItems,
    shippingAddress,
    payment,
    subtotal, tax, shipping, discount, total,
    couponCode: normalizedCoupon,
    status: 'pending',
    timeline: [{ status: 'pending', note: 'Order placed', at: now, date: now }],
  });

  await Cart.findOneAndUpdate({ user: req.user!._id }, { $set: { items: [] } });
  await sendOrderConfirmation(req.user!.email, String(order._id), total);

  res.status(201).json({ order: shapeOrder(order) });
});

export const getMyOrders = asyncHandler(async (req: Request, res: Response) => {
  const { page, limit, skip } = getPagination(req, { page: 1, limit: 10, max: 50 });
  const filter: any = { user: req.user!._id };
  if (req.query.status) filter.status = req.query.status;
  const [items, total] = await Promise.all([
    Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Order.countDocuments(filter),
  ]);
  res.json({ items: items.map(shapeOrder), page, pages: Math.max(1, Math.ceil(total / limit)), total });
});

export const getOrderById = asyncHandler(async (req: Request, res: Response) => {
  const id = asString(req.params.id as any);
  parseObjectId(id, 'order ID');
  const order = await Order.findById(id).populate('user', 'name email');
  if (!order) throw new AppError(404, 'Order not found');
  const isOwner = String(order.user?._id || order.user) === String(req.user!._id);
  if (!isOwner && req.user!.role !== 'admin') throw new AppError(403, 'Not authorized');
  res.json({ order: shapeOrder(order) });
});

export const trackOrder = asyncHandler(async (req: Request, res: Response) => {
  const id = asString(req.params.id as any);
  parseObjectId(id, 'order ID');
  const order = await Order.findById(id).populate('user', 'name email');
  if (!order) throw new AppError(404, 'Order not found');
  res.json({ order: shapeOrder(order) });
});

export const updateOrderStatus = asyncHandler(async (req: Request, res: Response) => {
  const id = asString(req.params.id as any);
  parseObjectId(id, 'order ID');
  const { status, note } = req.body;
  const order = await Order.findById(id);
  if (!order) throw new AppError(404, 'Order not found');
  order.status = status;
  const now = new Date();
  order.timeline.push({ status, note: note || '', at: now, date: now } as any);
  if (status === 'delivered' && order.payment.method === 'cod') {
    order.payment.status = 'paid';
    order.payment.paidAt = new Date();
  }
  await order.save();
  res.json({ order: shapeOrder(order) });
});


