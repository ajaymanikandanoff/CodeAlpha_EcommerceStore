import { z } from 'zod';

export const cartAddSchema = z.object({
  productId: z.string().min(1),
  quantity: z.coerce.number().int().min(1).default(1),
});

export const cartUpdateSchema = z.object({
  quantity: z.coerce.number().int().min(0),
});
