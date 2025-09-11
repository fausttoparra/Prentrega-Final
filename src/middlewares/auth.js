// src/middlewares/auth.js
import passport from "passport";

/**
 * Requiere sesión JWT válida (estrategia 'current' definida en passport.config.js)
 */
export const requireAuth = passport.authenticate("current", { session: false });

/**
 * Autoriza por roles. Uso: app.get('/ruta', requireAuth, authorizeRoles('admin','manager'), handler)
 */
export const authorizeRoles = (...roles) => (req, res, next) => {
  const role = req.user?.role;
  if (!role) {
    return res.status(401).json({ status: "error", error: "No autenticado" });
  }
  if (!roles.includes(role)) {
    return res.status(403).json({ status: "error", error: "Forbidden" });
  }
  return next();
};

/**
 * El usuario solo puede operar su propio carrito.
 * Opcional: admins pueden operar cualquier carrito (override).
 */
export const requireCartOwner = (req, res, next) => {
  const cid = (req.params?.cid || "").toString();
  const userCart = req.user?.cart?.toString?.() || null;

  if (!req.user?._id) {
    return res.status(401).json({ status: "error", error: "No autenticado" });
  }

  // Admin override (si querés permitir que admin opere cualquier carrito)
  if (req.user.role === "admin") {
    return next();
  }

  if (!userCart || userCart !== cid) {
    return res
      .status(403)
      .json({ status: "error", error: "Solo puedes operar tu propio carrito" });
  }

  return next();
};
