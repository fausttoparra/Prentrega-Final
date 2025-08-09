import CartDAO from '../dao/mongo/cart.dao.js';

export default class CartRepository {
  constructor() { this.dao = new CartDAO(); }

  create = () => this.dao.create();
  getById = (id) => this.dao.getById(id);
  addItem = (cid, pid, q) => this.dao.addItem(cid, pid, q);
  removeItem = (cid, pid) => this.dao.removeItem(cid, pid);
  setItems = (cid, items) => this.dao.setItems(cid, items);
}
