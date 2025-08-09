import { Router } from "express";
import {
  ensureMyCart,
  getCart,
  addProductToCart,
  removeProductFromCart,
  purchaseCart,
} from "../controllers/carts.controller.js";
import { requireAuth, authorizeRoles, requireCartOwner } from "../middlewares/auth.js";

const router = Router();

// Crear/obtener el carrito del usuario autenticado
router.post("/mine/ensure", requireAuth, authorizeRoles("user"), ensureMyCart);

// Ver carrito propio
router.get("/:cid", requireAuth, requireCartOwner, getCart);

// Solo USER puede operar su carrito
router.post("/:cid/product/:pid", requireAuth, authorizeRoles("user"), requireCartOwner, addProductToCart);
router.delete("/:cid/product/:pid", requireAuth, authorizeRoles("user"), requireCartOwner, removeProductFromCart);

// Comprar
router.post("/:cid/purchase", requireAuth, authorizeRoles("user"), requireCartOwner, purchaseCart);

export default router;
