import { ProductModel } from '../../models/product.js';

export default class ProductDAO {
  create(data) { return ProductModel.create(data); }

  getAll({ page = 1, limit = 10, sort = '', query = '' }) {
    const filter = query
      ? { $or: [{ title: new RegExp(query, 'i') }, { category: new RegExp(query, 'i') }] }
      : {};
    const sortOpt = sort === 'asc' ? { price: 1 } : sort === 'desc' ? { price: -1 } : {};
    return ProductModel.paginate(filter, { page, limit, sort: sortOpt, lean: true });
  }

  getById(id) { return ProductModel.findById(id).lean(); }

  update(id, data) { return ProductModel.findByIdAndUpdate(id, data, { new: true, lean: true }); }

  delete(id) { return ProductModel.findByIdAndDelete(id); }

  // atomic: descuenta stock si hay suficiente
  async decStockIfAvailable(productId, qty) {
    return ProductModel.findOneAndUpdate(
      { _id: productId, stock: { $gte: qty } },
      { $inc: { stock: -qty } },
      { new: false } // devuelve doc previo (para tomar price)
    ).lean();
  }
}
