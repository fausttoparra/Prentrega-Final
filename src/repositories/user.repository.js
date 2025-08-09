import UserDAO from '../dao/mongo/user.dao.js';

export default class UserRepository {
  constructor() { this.dao = new UserDAO(); }

  create = (d) => this.dao.create(d);
  findByEmail = (e) => this.dao.findByEmail(e);
  findById = (id) => this.dao.findById(id);
  updatePassword = (id, pass) => this.dao.updatePassword(id, pass);
  setCart = (id, cartId) => this.dao.setCart(id, cartId);
}
