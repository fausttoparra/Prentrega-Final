// src/repositories/resetToken.repository.js
import ResetTokenDAO from "../dao/mongo/resetToken.dao.js";

export default class ResetTokenRepository {
  constructor() {
    this.dao = new ResetTokenDAO();
  }

  create = async (data) => {
    if (!data?.userId || !data?.tokenHash || !data?.expiresAt) {
      throw new Error("❌ ResetTokenRepository.create: faltan campos requeridos");
    }
    return this.dao.create(data);
  };

  findValid = async (data) => {
    if (!data?.userId || !data?.tokenHash) {
      return null;
    }
    return this.dao.findValid(data);
  };

  deleteById = async (id) => {
    if (!id) throw new Error("❌ ResetTokenRepository.deleteById: id requerido");
    return this.dao.deleteById(id);
  };

  deleteAllForUser = async (userId) => {
    if (!userId) throw new Error("❌ ResetTokenRepository.deleteAllForUser: userId requerido");
    return this.dao.deleteAllForUser(userId);
  };
}
