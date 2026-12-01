import { z } from 'zod';

const addressSchema = z.object({
  fullName: z.string().min(1),
  phone: z.string().min(3),
  street: z.string().min(1),
  city: z.string().min(1),
  state: z.string().min(1),
  postalCode: z.string().min(1),
  country: z.string().min(1),
});

export const createOrderSchema = z.object({
  items: z.array(z.object({
    productId: z.string().min(1),
    quantity: z.coerce.number().int().min(1),
  })).min(1),
  shippingAddress: addressSchema,
  paymentMethod: z.enum(['card', 'cod']),
  couponCode: z.string().optional().nullable(),
  paymentDetails: z.record(z.any()).optional(),
});

export const orderStatusSchema = z.object({
  status: z.enum(['pending', 'processing', 'shipped', 'delivered', 'cancelled']),
  note: z.string().optional().default(''),
});
