import jwt from 'jsonwebtoken';
import { config } from '../config.js';

export interface JwtPayload {
  id: string;
  role: 'user' | 'admin';
}

export const signToken = (payload: JwtPayload) =>
  jwt.sign(payload, config.jwtSecret, { expiresIn: config.jwtExpiresIn as jwt.SignOptions['expiresIn'] });

export const verifyToken = (token: string) =>
  jwt.verify(token, config.jwtSecret) as JwtPayload & jwt.JwtPayload;
