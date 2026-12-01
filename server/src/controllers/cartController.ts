import type { Request, Response } from 'express';
import { Cart } from '../models/Cart.js';
import { Product } from '../models/Product.js';
import { AppError, asyncHandler } from '../utils/errors.js';
import { asString, parseObjectId } from '../utils/query.js';

const shapeCart = async (userId: any) => {
  const cart = await Cart.findOne({ user: userId }).populate('items.product');
  const items = (cart?.items || []).filter((i: any) => i.product).map((i: any) => ({
    product: i.product,
    quantity: i.quantity,
  }));
  const subtotal = items.reduce((sum: number, i: any) => sum + Number(i.product.price) * i.quantity, 0);
  const totalItems = items.reduce((sum: number, i: any) => sum + i.quantity, 0);
  return { items, subtotal: Math.round(subtotal * 100) / 100, totalItems };
};

export const getCart = asyncHandler(async (req: Request, res: Response) => {
  res.json(await shapeCart(req.user!._id));
});

export const addToCart = asyncHandler(async (req: Request, res: Response) => {
  const { productId, quantity } = req.body;
  parseObjectId(productId, 'product ID');
  const product = await Product.findById(productId);
  if (!product || !product.isActive) throw new AppError(404, 'Product not found');
  if (product.stock < quantity) throw new AppError(400, 'Insufficient stock');
  let cart = await Cart.findOne({ user: req.user!._id });
  if (!cart) cart = await Cart.create({ user: req.user!._id, items: [] });
  const existing = cart.items.find((i: any) => String(i.product) === String(productId));
  const nextQty = (existing?.quantity || 0) + quantity;
  if (nextQty > product.stock) throw new AppError(400, 'Insufficient stock');
  if (existing) existing.quantity = nextQty;
  else cart.items.push({ product: product._id as any, quantity });
  await cart.save();
  res.json(await shapeCart(req.user!._id));
});

export const updateCartItem = asyncHandler(async (req: Request, res: Response) => {
  const { quantity } = req.body;
  const productId = asString(req.params.productId as any);
  parseObjectId(productId, 'product ID');
  let cart = await Cart.findOne({ user: req.user!._id });
  if (!cart) cart = await Cart.create({ user: req.user!._id, items: [] });
  const idx = cart.items.findIndex((i: any) => String(i.product) === productId);
  if (idx === -1) throw new AppError(404, 'Item not in cart');
  if (quantity <= 0) {
    cart.items.splice(idx, 1);
  } else {
    const product = await Product.findById(productId);
    if (!product) throw new AppError(404, 'Product not found');
    if (quantity > product.stock) throw new AppError(400, 'Insufficient stock');
    cart.items[idx].quantity = quantity;
  }
  await cart.save();
  res.json(await shapeCart(req.user!._id));
});

export const removeFromCart = asyncHandler(async (req: Request, res: Response) => {
  const productId = asString(req.params.productId as any);
  parseObjectId(productId, 'product ID');
  const cart = await Cart.findOne({ user: req.user!._id });
  if (cart) {
    cart.items = cart.items.filter((i: any) => String(i.product) !== productId) as any;
    await cart.save();
  }
  res.json(await shapeCart(req.user!._id));
});

export const clearCart = asyncHandler(async (req: Request, res: Response) => {
  await Cart.findOneAndUpdate({ user: req.user!._id }, { $set: { items: [] } }, { upsert: true });
  res.json(await shapeCart(req.user!._id));
});
