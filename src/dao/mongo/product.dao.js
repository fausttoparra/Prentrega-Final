// src/dao/mongo/product.dao.js
import { ProductModel } from "../../models/product.js";

export default class ProductDAO {
  async create(data) {
    const prod = await ProductModel.create(data);
    return prod.toObject(); // siempre lean
  }

  async getAll({ page = 1, limit = 10, sort = "", query = "" }) {
    const filter = query
      ? {
          $or: [
            { title: { $regex: query, $options: "i" } },
            { category: { $regex: query, $options: "i" } },
          ],
        }
      : {};

    const sortOpt =
      sort === "asc" ? { price: 1 } : sort === "desc" ? { price: -1 } : {};

    return ProductModel.paginate(filter, {
      page: Number(page) || 1,
      limit: Number(limit) || 10,
      sort: sortOpt,
      lean: true,
    });
  }

  getById(id) {
    return ProductModel.findById(id).lean();
  }

  update(id, data) {
    return ProductModel.findByIdAndUpdate(id, data, { new: true, lean: true });
  }

  delete(id) {
    return ProductModel.findByIdAndDelete(id).lean();
  }

  async decStockIfAvailable(productId, qty) {
    const quantity = Number(qty) || 0;
    if (quantity <= 0) return null;

    // Devuelve el producto ANTES de la actualización (para tomar price)
    return ProductModel.findOneAndUpdate(
      { _id: productId, stock: { $gte: quantity } },
      { $inc: { stock: -quantity } },
      { new: false }
    ).lean();
  }
}
