import type { Request, Response, NextFunction } from 'express';
import { User, type IUser } from '../models/User.js';
import { AppError } from '../utils/errors.js';
import { verifyToken } from '../utils/jwt.js';

declare global {
  namespace Express {
    interface Request {
      user?: IUser;
      auth?: { id: string; role: 'user' | 'admin' };
    }
  }
}

const getToken = (req: Request) => {
  const header = req.headers.authorization;
  if (header?.startsWith('Bearer ')) return header.slice(7);
  return null;
};

export const requireAuth = async (req: Request, _res: Response, next: NextFunction) => {
  try {
    const token = getToken(req);
    if (!token) throw new AppError(401, 'Authentication required');
    const payload = verifyToken(token);
    const user = await User.findById(payload.id);
    if (!user) throw new AppError(401, 'User no longer exists');
    if (user.isBlocked) throw new AppError(403, 'Account is blocked');
    req.user = user;
    req.auth = { id: String(user._id), role: user.role };
    next();
  } catch (err) {
    next(err);
  }
};

export const optionalAuth = async (req: Request, _res: Response, next: NextFunction) => {
  try {
    const token = getToken(req);
    if (!token) return next();
    const payload = verifyToken(token);
    const user = await User.findById(payload.id);
    if (user && !user.isBlocked) {
      req.user = user;
      req.auth = { id: String(user._id), role: user.role };
    }
    next();
  } catch {
    next();
  }
};

export const requireAdmin = (req: Request, _res: Response, next: NextFunction) => {
  if (req.user?.role !== 'admin') return next(new AppError(403, 'Admin access required'));
  next();
};
