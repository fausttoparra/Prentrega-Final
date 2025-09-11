import { Router } from "express";
import {
  ensureMyCart,
  getCart,
  addProductToCart,
  removeProductFromCart,
  purchaseCart,
} from "../controllers/carts.controller.js";
import {
  requireAuth,
  authorizeRoles,
  requireCartOwner,
} from "../middlewares/auth.js";

const router = Router();

/**
 * @openapi
 * tags:
 *   - name: Carts
 *     description: Operaciones sobre carritos de compra
 */

/**
 * @openapi
 * /api/carts/mine/ensure:
 *   post:
 *     summary: Crear o recuperar el carrito del usuario autenticado
 *     tags: [Carts]
 *     responses:
 *       200: { description: Carrito existente }
 *       201: { description: Carrito creado }
 *       401: { description: No autenticado }
 */
router.post(
  "/mine/ensure",
  requireAuth,
  authorizeRoles("user"),
  ensureMyCart
);

/**
 * @openapi
 * /api/carts/{cid}:
 *   get:
 *     summary: Ver un carrito por ID (solo dueño)
 *     tags: [Carts]
 *     parameters:
 *       - in: path
 *         name: cid
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Carrito encontrado }
 *       403: { description: Acceso denegado }
 *       404: { description: Carrito no encontrado }
 */
router.get("/:cid", requireAuth, requireCartOwner, getCart);

/**
 * @openapi
 * /api/carts/{cid}/product/{pid}:
 *   post:
 *     summary: Agregar un producto al carrito
 *     tags: [Carts]
 *   delete:
 *     summary: Eliminar un producto del carrito
 *     tags: [Carts]
 */
router.post(
  "/:cid/product/:pid",
  requireAuth,
  authorizeRoles("user"),
  requireCartOwner,
  addProductToCart
);

router.delete(
  "/:cid/product/:pid",
  requireAuth,
  authorizeRoles("user"),
  requireCartOwner,
  removeProductFromCart
);

/**
 * @openapi
 * /api/carts/{cid}/purchase:
 *   post:
 *     summary: Comprar los productos del carrito
 *     tags: [Carts]
 *     responses:
 *       200: { description: Compra realizada }
 *       403: { description: Solo el dueño del carrito puede comprar }
 */
router.post(
  "/:cid/purchase",
  requireAuth,
  authorizeRoles("user"),
  requireCartOwner,
  purchaseCart
);

export default router;
