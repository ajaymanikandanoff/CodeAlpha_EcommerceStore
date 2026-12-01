import mongoose, { Schema, type HydratedDocument, type InferSchemaType } from 'mongoose';

const couponSchema = new Schema({
  code: { type: String, required: true, unique: true, uppercase: true, trim: true, index: true },
  discountType: { type: String, enum: ['percent', 'fixed'], required: true },
  value: { type: Number, required: true, min: 0 },
  minOrder: { type: Number, min: 0, default: 0 },
  maxDiscount: { type: Number, min: 0 },
  expiresAt: { type: Date },
  usageLimit: { type: Number, min: 0 },
  usedCount: { type: Number, default: 0, min: 0 },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

export type CouponSchema = InferSchemaType<typeof couponSchema>;
export type ICoupon = HydratedDocument<CouponSchema>;
export const Coupon = mongoose.model('Coupon', couponSchema);
