import { z } from 'zod';

const specSchema = z.object({ key: z.string().min(1), value: z.string().min(1) });

export const productSchema = z.object({
  name: z.string().min(1),
  slug: z.string().min(1).optional(),
  description: z.string().min(1),
  shortDescription: z.string().optional().default(''),
  price: z.coerce.number().min(0),
  compareAtPrice: z.coerce.number().min(0).optional().nullable(),
  category: z.string().min(1),
  brand: z.string().optional().default(''),
  images: z.array(z.string().min(1)).default([]),
  stock: z.coerce.number().int().min(0).default(0),
  features: z.array(z.string()).default([]),
  specifications: z.array(specSchema).default([]),
  tags: z.array(z.string()).default([]),
  isFeatured: z.boolean().optional().default(false),
  isActive: z.boolean().optional().default(true),
  badge: z.string().optional().default(''),
});
export const productUpdateSchema = productSchema.partial();
