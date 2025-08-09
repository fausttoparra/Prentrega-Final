import { v4 as uuidv4 } from "uuid";
import CartRepository from "../repositories/cart.repository.js";
import ProductRepository from "../repositories/product.repository.js";
import TicketRepository from "../repositories/ticket.repository.js";
import UserRepository from "../repositories/user.repository.js";

const cartRepo = new CartRepository();
const productRepo = new ProductRepository();
const ticketRepo = new TicketRepository();
const userRepo = new UserRepository();

export const ensureMyCart = async (req, res) => {
  try {
    if (req.user.cart) {
      const cart = await cartRepo.getById(req.user.cart);
      return res.json({ status: "success", payload: cart });
    }
    const cart = await cartRepo.create();
    await userRepo.setCart(req.user._id, cart._id);
    res.status(201).json({ status: "success", payload: cart });
  } catch (e) {
    res.status(500).json({ status: "error", error: e.message });
  }
};

export const getCart = async (req, res) => {
  const cart = await cartRepo.getById(req.params.cid);
  if (!cart) return res.status(404).json({ status: "error", error: "No encontrado" });
  res.json({ status: "success", payload: cart });
};

export const addProductToCart = async (req, res) => {
  try {
    const { cid, pid } = req.params;
    const { quantity = 1 } = req.body;
    const p = await productRepo.getById(pid);
    if (!p) return res.status(404).json({ status: "error", error: "Producto inexistente" });

    const cart = await cartRepo.addItem(cid, pid, Number(quantity));
    res.json({ status: "success", payload: cart });
  } catch (e) {
    res.status(500).json({ status: "error", error: e.message });
  }
};

export const removeProductFromCart = async (req, res) => {
  try {
    const { cid, pid } = req.params;
    const cart = await cartRepo.removeItem(cid, pid);
    res.json({ status: "success", payload: cart });
  } catch (e) {
    res.status(500).json({ status: "error", error: e.message });
  }
};

export const purchaseCart = async (req, res) => {
  try {
    const cid = req.params.cid;
    const cart = await cartRepo.getById(cid);
    if (!cart) return res.status(404).json({ status: "error", error: "Carrito no encontrado" });

    const purchased = [];
    const failures = [];

    for (const it of cart.items) {
      const qty = it.quantity;
      const updated = await productRepo.decStockIfAvailable(it.product._id, qty);
      if (updated) {
        const unitPrice = updated.price;
        purchased.push({
          product: it.product._id,
          quantity: qty,
          unit_price: unitPrice,
          subtotal: unitPrice * qty,
        });
      } else {
        failures.push({ product: it.product._id.toString(), wanted: qty });
      }
    }

    const total = purchased.reduce((acc, i) => acc + i.subtotal, 0);

    let ticket = null;
    if (purchased.length > 0) {
      ticket = await ticketRepo.create({
        code: uuidv4(),
        amount: total,
        purchaser: req.user.email,
        items: purchased,
      });
    }

    const remainingItems = cart.items
      .filter(i => failures.find(f => f.product === i.product._id.toString()))
      .map(i => ({ product: i.product._id, quantity: i.quantity }));

    await cartRepo.setItems(cid, remainingItems);

    res.json({
      status: "success",
      payload: { ticket, purchasedCount: purchased.length, notProcessed: failures, remainingItems },
    });
  } catch (e) {
    res.status(500).json({ status: "error", error: e.message });
  }
};
