import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

export const connectDB = async () => {
  try {
    const uri = process.env.MONGO_URI;
    if (!uri) throw new Error("❌ Falta MONGO_URI en .env");

    await mongoose.connect(uri, {
      dbName: process.env.DB_NAME || "ecommerce",
    });

    console.log("✅ MongoDB conectado:", uri);
  } catch (err) {
    console.error("❌ Error conectando a MongoDB:", err.message);
    process.exit(1); // detiene la app si no puede conectar
  }
};
