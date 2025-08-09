import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

export const connectDB = async () => {
  const uri = process.env.MONGO_URI;
  if (!uri) throw new Error('Falta MONGO_URI en .env');

  await mongoose.connect(uri, {
    dbName: 'ecommerce',
  });
  console.log('✅ MongoDB conectado');
};
