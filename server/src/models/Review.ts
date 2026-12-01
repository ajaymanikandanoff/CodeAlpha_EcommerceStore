import mongoose, { Schema, type HydratedDocument, type InferSchemaType } from 'mongoose';

const reviewSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  product: { type: Schema.Types.ObjectId, ref: 'Product', required: true, index: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  title: { type: String, default: '', trim: true },
  comment: { type: String, required: true, trim: true },
}, { timestamps: true });

reviewSchema.index({ user: 1, product: 1 }, { unique: true });

export type ReviewSchema = InferSchemaType<typeof reviewSchema>;
export type IReview = HydratedDocument<ReviewSchema>;
export const Review = mongoose.model('Review', reviewSchema);
