import mongoose, { Schema, type HydratedDocument, type InferSchemaType } from 'mongoose';
import slugify from 'slugify';

const specSchema = new Schema({ key: { type: String, required: true }, value: { type: String, required: true } }, { _id: false });

const productSchema = new Schema({
  name: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true, index: true },
  description: { type: String, required: true },
  shortDescription: { type: String, default: '' },
  price: { type: Number, required: true, min: 0 },
  compareAtPrice: { type: Number, min: 0 },
  category: { type: Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
  brand: { type: String, default: '' },
  images: [{ type: String, required: true }],
  stock: { type: Number, required: true, min: 0, default: 0 },
  features: [{ type: String }],
  specifications: [specSchema],
  tags: [{ type: String }],
  isFeatured: { type: Boolean, default: false, index: true },
  isActive: { type: Boolean, default: true, index: true },
  badge: { type: String, default: '' },
  averageRating: { type: Number, default: 0, min: 0, max: 5 },
  reviewCount: { type: Number, default: 0, min: 0 },
  numReviews: { type: Number, default: 0, min: 0 },
  sold: { type: Number, default: 0, min: 0 },
}, { timestamps: true });

productSchema.index({ name: 'text', description: 'text', shortDescription: 'text', brand: 'text', tags: 'text' });
productSchema.index({ price: 1, averageRating: -1, createdAt: -1 });

productSchema.pre('validate', async function () {
  if (this.name && (!this.slug || this.isModified('name'))) {
    const base = slugify(this.name, { lower: true, strict: true, trim: true }) || 'product';
    let slug = base;
    let i = 1;
    while (await mongoose.models.Product.exists({ slug, _id: { $ne: this._id } })) {
      slug = `${base}-${i++}`;
    }
    this.slug = slug;
  }
  if (this.isModified('reviewCount')) this.numReviews = this.reviewCount;
});

export type ProductSchema = InferSchemaType<typeof productSchema>;
export type IProduct = HydratedDocument<ProductSchema>;
export const Product = mongoose.model('Product', productSchema);
