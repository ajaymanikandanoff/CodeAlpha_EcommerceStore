import mongoose, { Schema, type HydratedDocument, type InferSchemaType } from 'mongoose';

const orderItemSchema = new Schema({
  product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
  name: { type: String, required: true },
  image: { type: String, default: '' },
  price: { type: Number, required: true, min: 0 },
  quantity: { type: Number, required: true, min: 1 },
}, { _id: false });

const addressSchema = new Schema({
  fullName: { type: String, required: true },
  phone: { type: String, required: true },
  street: { type: String, required: true },
  city: { type: String, required: true },
  state: { type: String, required: true },
  postalCode: { type: String, required: true },
  country: { type: String, required: true },
}, { _id: false });

const timelineSchema = new Schema({
  status: { type: String, required: true },
  note: { type: String, default: '' },
  at: { type: Date, default: Date.now },
  date: { type: Date, default: Date.now },
}, { _id: false });

const paymentSchema = new Schema({
  method: { type: String, enum: ['card', 'cod'], required: true },
  status: { type: String, enum: ['pending', 'paid', 'failed', 'refunded'], default: 'pending' },
  transactionId: { type: String, default: '' },
  paidAt: { type: Date },
}, { _id: false });

const orderSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  items: [orderItemSchema],
  shippingAddress: { type: addressSchema, required: true },
  payment: { type: paymentSchema, required: true },
  subtotal: { type: Number, required: true, min: 0 },
  tax: { type: Number, required: true, min: 0, default: 0 },
  shipping: { type: Number, required: true, min: 0, default: 0 },
  discount: { type: Number, required: true, min: 0, default: 0 },
  total: { type: Number, required: true, min: 0 },
  couponCode: { type: String, default: '' },
  status: { type: String, enum: ['pending', 'processing', 'shipped', 'delivered', 'cancelled'], default: 'pending', index: true },
  timeline: [timelineSchema],
  notes: { type: String, default: '' },
}, { timestamps: true });

orderSchema.index({ createdAt: -1 });

export type OrderSchema = InferSchemaType<typeof orderSchema>;
export type IOrder = HydratedDocument<OrderSchema>;
export const Order = mongoose.model('Order', orderSchema);
