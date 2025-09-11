// src/repositories/cart.repository.js
import CartDAO from "../dao/mongo/cart.dao.js";

export default class CartRepository {
  constructor() {
    this.dao = new CartDAO();
  }

  create = async () => {
    return this.dao.create();
  };

  getById = async (id) => {
    if (!id) throw new Error("❌ CartRepository.getById: id requerido");
    return this.dao.getById(id);
  };

  addItem = async (cid, pid, q = 1) => {
    if (!cid || !pid) {
      throw new Error("❌ CartRepository.addItem: cid y pid son requeridos");
    }
    return this.dao.addItem(cid, pid, q);
  };

  removeItem = async (cid, pid) => {
    if (!cid || !pid) {
      throw new Error("❌ CartRepository.removeItem: cid y pid son requeridos");
    }
    return this.dao.removeItem(cid, pid);
  };

  setItems = async (cid, items) => {
    if (!cid) throw new Error("❌ CartRepository.setItems: cid requerido");
    if (!Array.isArray(items)) items = [];
    return this.dao.setItems(cid, items);
  };
}
