// src/models/adoption.js
import mongoose from "mongoose";

const collection = "adoptions";

const AdoptionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    pet: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Pet",
      required: true,
    },
    adoptedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

export const AdoptionModel = mongoose.model(collection, AdoptionSchema);
export default AdoptionModel;
