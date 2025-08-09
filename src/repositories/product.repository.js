import ProductDAO from '../dao/mongo/product.dao.js';

export default class ProductRepository {
  constructor() { this.dao = new ProductDAO(); }

  create = (d) => this.dao.create(d);
  getAll = (p) => this.dao.getAll(p);
  getById = (id) => this.dao.getById(id);
  update = (id, d) => this.dao.update(id, d);
  delete = (id) => this.dao.delete(id);
  decStockIfAvailable = (id, qty) => this.dao.decStockIfAvailable(id, qty);
}
