import { CartModel } from "../../models/cart.js";

export default class CartDAO {
  create() { return CartModel.create({ items: [] }); }

  getById(id) { return CartModel.findById(id).populate("items.product").lean(); }

  async addItem(cartId, productId, quantity = 1) {
    const cart = await CartModel.findById(cartId);
    if (!cart) return null;
    const idx = cart.items.findIndex(i => i.product.toString() === productId.toString());
    if (idx >= 0) cart.items[idx].quantity += quantity;
    else cart.items.push({ product: productId, quantity });
    await cart.save();
    return cart.populate("items.product");
  }

  async removeItem(cartId, productId) {
    const cart = await CartModel.findById(cartId);
    if (!cart) return null;
    cart.items = cart.items.filter(i => i.product.toString() !== productId.toString());
    await cart.save();
    return cart.populate("items.product");
  }

  async setItems(cartId, items) {
    const cart = await CartModel.findById(cartId);
    if (!cart) return null;
    cart.items = items;
    await cart.save();
    return cart.populate("items.product");
  }
}
