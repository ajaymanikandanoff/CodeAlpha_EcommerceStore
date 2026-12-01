import mongoose, { Schema, type HydratedDocument, type InferSchemaType } from 'mongoose';

const cartItemSchema = new Schema({
  product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
  quantity: { type: Number, required: true, min: 1, default: 1 },
}, { _id: false });

const cartSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
  items: [cartItemSchema],
}, { timestamps: true });

export type CartSchema = InferSchemaType<typeof cartSchema>;
export type ICart = HydratedDocument<CartSchema>;
export const Cart = mongoose.model('Cart', cartSchema);
