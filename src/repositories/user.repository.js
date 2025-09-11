// src/repositories/user.repository.js
import UserDAO from "../dao/mongo/user.dao.js";

export default class UserRepository {
  constructor() {
    this.dao = new UserDAO();
  }

  create = async (data) => {
    if (!data?.email || !data?.password) {
      throw new Error("❌ UserRepository.create: faltan email o password");
    }
    return this.dao.create(data);
  };

  findByEmail = async (email) => {
    if (!email) throw new Error("❌ UserRepository.findByEmail: email requerido");
    return this.dao.findByEmail(email);
  };

  findById = async (id) => {
    if (!id) throw new Error("❌ UserRepository.findById: id requerido");
    return this.dao.findById(id);
  };

  updatePassword = async (id, newPassword) => {
    if (!id || !newPassword) {
      throw new Error("❌ UserRepository.updatePassword: id y nueva password requeridos");
    }
    return this.dao.updatePassword(id, newPassword);
  };

  setCart = async (id, cartId) => {
    if (!id || !cartId) {
      throw new Error("❌ UserRepository.setCart: id y cartId requeridos");
    }
    return this.dao.setCart(id, cartId);
  };
}
