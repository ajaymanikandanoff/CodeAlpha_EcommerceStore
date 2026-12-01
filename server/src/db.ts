import mongoose from 'mongoose';
import { config } from './config.js';

export const connectDB = async (uri = config.mongoUri) => {
  mongoose.set('strictQuery', true);
  await mongoose.connect(uri);
  return mongoose.connection;
};

export const disconnectDB = async () => {
  await mongoose.disconnect();
};
