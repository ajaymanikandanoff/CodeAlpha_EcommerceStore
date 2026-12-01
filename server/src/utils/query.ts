import type { Request } from 'express';
import mongoose from 'mongoose';
import { AppError } from './errors.js';

export const getPagination = (req: Request, defaults = { page: 1, limit: 12, max: 50 }) => {
  const page = Math.max(1, Number(req.query.page) || defaults.page);
  const limit = Math.min(defaults.max, Math.max(1, Number(req.query.limit) || defaults.limit));
  return { page, limit, skip: (page - 1) * limit };
};

export const asString = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] : (value ?? '');

export const parseObjectId = (id: string, label = 'ID') => {
  if (!mongoose.isValidObjectId(id)) throw new AppError(400, `Invalid ${label}`);
  return new mongoose.Types.ObjectId(id);
};

export const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
