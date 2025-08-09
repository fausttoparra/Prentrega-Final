import ResetTokenDAO from '../dao/mongo/resetToken.dao.js';

export default class ResetTokenRepository {
  constructor() {
    this.dao = new ResetTokenDAO();
  }

  create = (data) => this.dao.create(data);
  findValid = (data) => this.dao.findValid(data);
  deleteById = (id) => this.dao.deleteById(id);
  deleteAllForUser = (userId) => this.dao.deleteAllForUser(userId);
}
