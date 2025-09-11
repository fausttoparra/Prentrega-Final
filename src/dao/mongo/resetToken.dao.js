// src/dao/mongo/resetToken.dao.js
import { ResetTokenModel } from "../../models/resetToken.js";

export default class ResetTokenDAO {
  async create({ userId, tokenHash, expiresAt }) {
    if (!userId || !tokenHash || !expiresAt) {
      throw new Error("❌ Faltan campos requeridos en ResetTokenDAO.create");
    }
    const token = await ResetTokenModel.create({ userId, tokenHash, expiresAt });
    return token.toObject();
  }

  async findValid({ tokenHash, userId }) {
    if (!tokenHash || !userId) return null;
    const now = new Date();
    return ResetTokenModel.findOne({
      tokenHash,
      userId,
      expiresAt: { $gt: now },
    }).lean();
  }

  async deleteById(id) {
    return ResetTokenModel.findByIdAndDelete(id).lean();
  }

  async deleteAllForUser(userId) {
    return ResetTokenModel.deleteMany({ userId });
  }
}
