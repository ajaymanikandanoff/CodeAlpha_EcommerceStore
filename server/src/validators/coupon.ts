import { z } from 'zod';

export const couponSchema = z.object({
  code: z.string().min(1),
  discountType: z.enum(['percent', 'fixed']),
  value: z.coerce.number().positive(),
  minOrder: z.coerce.number().min(0).optional(),
  maxDiscount: z.coerce.number().min(0).optional().nullable(),
  expiresAt: z.string().datetime().or(z.string().min(1)).optional().nullable(),
  usageLimit: z.coerce.number().int().min(0).optional().nullable(),
  isActive: z.boolean().optional(),
});
export const couponUpdateSchema = couponSchema.partial();
export const couponValidateSchema = z.object({
  code: z.string().min(1),
  subtotal: z.coerce.number().min(0),
});
