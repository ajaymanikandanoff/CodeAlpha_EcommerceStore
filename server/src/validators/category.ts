import { z } from 'zod';

export const categorySchema = z.object({
  name: z.string().min(1),
  slug: z.string().min(1).optional(),
  description: z.string().optional().default(''),
  image: z.string().optional().default(''),
  icon: z.string().optional().default(''),
});
export const categoryUpdateSchema = categorySchema.partial();
