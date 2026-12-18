// Connects Mongoose to the MongoDB Atlas database using MONGODB_URI.
import mongoose from 'mongoose';
import { env } from './env.js';

export async function connectDatabase() {
  await mongoose.connect(env.mongodbUri);
}
