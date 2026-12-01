import type { Request, Response } from 'express';
import { AppError, asyncHandler } from '../utils/errors.js';

export const uploadImage = asyncHandler(async (req: Request, res: Response) => {
  const file = (req as any).file as Express.Multer.File | undefined;
  if (!file) throw new AppError(400, 'Image file is required');
  res.status(201).json({ url: `/uploads/${file.filename}` });
});
