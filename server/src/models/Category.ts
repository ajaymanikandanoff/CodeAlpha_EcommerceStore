import mongoose, { Schema, type HydratedDocument, type InferSchemaType } from 'mongoose';
import slugify from 'slugify';

const categorySchema = new Schema({
  name: { type: String, required: true, trim: true, unique: true },
  slug: { type: String, required: true, unique: true, index: true },
  description: { type: String, default: '' },
  image: { type: String, default: '' },
  icon: { type: String, default: '' },
}, { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } });

categorySchema.pre('validate', function () {
  if (this.name && (!this.slug || this.isModified('name'))) {
    this.slug = slugify(this.name, { lower: true, strict: true, trim: true });
  }
});

categorySchema.virtual('productCount', {
  ref: 'Product',
  localField: '_id',
  foreignField: 'category',
  count: true,
});

export type CategorySchema = InferSchemaType<typeof categorySchema>;
export type ICategory = HydratedDocument<CategorySchema>;
export const Category = mongoose.model('Category', categorySchema);
