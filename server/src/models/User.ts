import mongoose, { Schema, type HydratedDocument, type InferSchemaType } from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
  password: { type: String, required: true, minlength: 6, select: false },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  avatar: { type: String, default: '' },
  phone: { type: String, default: '' },
  isBlocked: { type: Boolean, default: false },
  wishlist: [{ type: Schema.Types.ObjectId, ref: 'Product' }],
}, { timestamps: true });

userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.comparePassword = function (candidate: string) {
  return bcrypt.compare(candidate, this.password);
};

userSchema.methods.toSafeObject = function () {
  return {
    id: String(this._id),
    name: this.name,
    email: this.email,
    role: this.role,
    avatar: this.avatar || undefined,
    phone: this.phone || undefined,
  };
};

export type UserSchema = InferSchemaType<typeof userSchema>;
export interface IUserMethods {
  comparePassword(candidate: string): Promise<boolean>;
  toSafeObject(): { id: string; name: string; email: string; role: 'user' | 'admin'; avatar?: string; phone?: string };
}
export type IUser = HydratedDocument<UserSchema, IUserMethods>;
export const User = mongoose.model<UserSchema, mongoose.Model<UserSchema, {}, IUserMethods>>('User', userSchema);
