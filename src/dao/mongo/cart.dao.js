// src/dao/mongo/cart.dao.js
import { CartModel } from "../../models/cart.js";

export default class CartDAO {
  async create() {
    const cart = await CartModel.create({ items: [] });
    // devolvemos lean para consistencia
    const doc = await CartModel.findById(cart._id).populate("items.product").lean();
    return doc;
  }

  getById(id) {
    return CartModel.findById(id).populate("items.product").lean();
  }

  async addItem(cartId, productId, quantity = 1) {
    // normalizar cantidad
    let qty = Number(quantity);
    if (!Number.isFinite(qty) || qty <= 0) qty = 1;

    const cart = await CartModel.findById(cartId);
    if (!cart) return null;

    // buscar item existente
    const idx = cart.items.findIndex((i) => i.product.toString() === productId.toString());
    if (idx >= 0) cart.items[idx].quantity += qty;
    else cart.items.push({ product: productId, quantity: qty });

    await cart.save();

    // devolver lean y populated
    const doc = await CartModel.findById(cart._id).populate("items.product").lean();
    return doc;
  }

  async removeItem(cartId, productId) {
    const cart = await CartModel.findById(cartId);
    if (!cart) return null;

    cart.items = cart.items.filter((i) => i.product.toString() !== productId.toString());
    await cart.save();

    const doc = await CartModel.findById(cart._id).populate("items.product").lean();
    return doc;
  }

  async setItems(cartId, items) {
    // items esperados: [{ product: ObjectId|string, quantity: number }, ...]
    const sanitized = Array.isArray(items)
      ? items
          .map((i) => ({
            product: i?.product,
            quantity: Math.max(1, Number(i?.quantity) || 1),
          }))
          .filter((i) => i.product)
      : [];

    const cart = await CartModel.findById(cartId);
    if (!cart) return null;

    cart.items = sanitized;
    await cart.save();

    const doc = await CartModel.findById(cart._id).populate("items.product").lean();
    return doc;
  }
}
