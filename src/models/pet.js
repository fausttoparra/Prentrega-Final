// src/models/pet.js
import mongoose from "mongoose";

const collection = "pets";

const PetSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    specie: {
      type: String,
      required: true,
      enum: ["dog", "cat", "bird", "other"], // podés ampliar
      default: "other",
    },
    adopted: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

export const PetModel = mongoose.model(collection, PetSchema);
export default PetModel;
