// src/repositories/product.repository.js
import ProductDAO from "../dao/mongo/product.dao.js";

export default class ProductRepository {
  constructor() {
    this.dao = new ProductDAO();
  }

  create = async (data) => {
    if (!data?.title || !data?.price) {
      throw new Error("❌ ProductRepository.create: faltan campos requeridos");
    }
    return this.dao.create(data);
  };

  getAll = async (params) => {
    return this.dao.getAll(params || {});
  };

  getById = async (id) => {
    if (!id) throw new Error("❌ ProductRepository.getById: id requerido");
    return this.dao.getById(id);
  };

  update = async (id, data) => {
    if (!id) throw new Error("❌ ProductRepository.update: id requerido");
    return this.dao.update(id, data);
  };

  delete = async (id) => {
    if (!id) throw new Error("❌ ProductRepository.delete: id requerido");
    return this.dao.delete(id);
  };

  decStockIfAvailable = async (id, qty) => {
    if (!id || !qty) {
      throw new Error("❌ ProductRepository.decStockIfAvailable: id y qty requeridos");
    }
    return this.dao.decStockIfAvailable(id, qty);
  };
}
