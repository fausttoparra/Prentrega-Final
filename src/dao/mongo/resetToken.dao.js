import { ResetTokenModel } from '../../models/resetToken.js';

export default class ResetTokenDAO {
  async create({ userId, tokenHash, expiresAt }) {
    return ResetTokenModel.create({ userId, tokenHash, expiresAt });
  }

  async findValid({ tokenHash, userId }) {
    const now = new Date();
    return ResetTokenModel.findOne({ tokenHash, userId, expiresAt: { $gt: now } });
  }

  async deleteById(id) {
    return ResetTokenModel.findByIdAndDelete(id);
  }

  async deleteAllForUser(userId) {
    return ResetTokenModel.deleteMany({ userId });
  }
}
