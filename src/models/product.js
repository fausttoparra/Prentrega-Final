import mongoose from "mongoose";
import mongoosePaginate from "mongoose-paginate-v2";

const productSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, default: "" },
  price: { type: Number, required: true, min: 0 },
  stock: { type: Number, required: true, min: 0 },
  category: { type: String, default: "general" },
  thumbnails: { type: [String], default: [] },
  code: { type: String, unique: true, required: true },
}, { timestamps: true });

productSchema.plugin(mongoosePaginate);

export const ProductModel = mongoose.model("Product", productSchema);
