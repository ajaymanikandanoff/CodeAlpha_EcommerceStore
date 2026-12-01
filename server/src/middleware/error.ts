import type { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import { AppError } from '../utils/errors.js';
import { config } from '../config.js';

export const notFound = (req: Request, _res: Response, next: NextFunction) => {
  next(new AppError(404, `Route not found: ${req.originalUrl}`));
};

export const errorHandler = (err: any, _req: Request, res: Response, _next: NextFunction) => {
  let status = err.statusCode || 500;
  let message = err.message || 'Internal server error';
  let errors = err.errors;

  if (err instanceof mongoose.Error.ValidationError) {
    status = 400;
    message = 'Validation failed';
    errors = Object.fromEntries(Object.entries(err.errors).map(([k, v]) => [k, v.message]));
  }
  if (err instanceof mongoose.Error.CastError) {
    status = 400;
    message = `Invalid ${err.path}`;
  }
  if (err?.code === 11000) {
    status = 409;
    const fields = Object.keys(err.keyPattern || {});
    message = fields.length ? `${fields.join(', ')} already exists` : 'Duplicate value';
    errors = err.keyValue;
  }
  if (err?.name === 'JsonWebTokenError' || err?.name === 'TokenExpiredError') {
    status = 401;
    message = err.name === 'TokenExpiredError' ? 'Token expired' : 'Invalid token';
  }
  if (err?.code === 'LIMIT_FILE_SIZE') {
    status = 400;
    message = `Image exceeds ${Math.round(config.maxImageSize / (1024 * 1024))}MB limit`;
  }

  if (status >= 500 && config.nodeEnv !== 'test') {
    console.error(err);
  }

  res.status(status).json({
    success: false,
    message,
    ...(errors !== undefined ? { errors } : {}),
  });
};
