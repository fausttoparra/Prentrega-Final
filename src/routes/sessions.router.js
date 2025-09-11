import { Router } from "express";
import {
  register,
  login,
  current,
  logout,
  requestPasswordReset,
  resetPassword,
} from "../controllers/sessions.controller.js";
import { requireAuth } from "../middlewares/auth.js";

const router = Router();

/**
 * @openapi
 * tags:
 *   - name: Sessions
 *     description: Autenticación y gestión de sesiones
 */

/**
 * @openapi
 * /api/sessions/register:
 *   post:
 *     summary: Registrar un nuevo usuario
 *     tags: [Sessions]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/CreateUserDTO"
 *     responses:
 *       201: { description: Usuario registrado }
 *       400: { description: Email ya registrado o datos inválidos }
 */
router.post("/register", register);

/**
 * @openapi
 * /api/sessions/login:
 *   post:
 *     summary: Iniciar sesión
 *     tags: [Sessions]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/LoginDTO"
 *     responses:
 *       200: { description: Sesión iniciada }
 *       401: { description: Credenciales inválidas }
 */
router.post("/login", login);

/**
 * @openapi
 * /api/sessions/current:
 *   get:
 *     summary: Obtener el usuario actual (requiere JWT)
 *     tags: [Sessions]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200: { description: Usuario actual }
 *       401: { description: No autenticado }
 */
router.get("/current", requireAuth, current);

/**
 * @openapi
 * /api/sessions/logout:
 *   post:
 *     summary: Cerrar sesión
 *     tags: [Sessions]
 *     responses:
 *       200: { description: Sesión cerrada }
 */
router.post("/logout", logout);

/**
 * @openapi
 * /api/sessions/password/forgot:
 *   post:
 *     summary: Solicitar reseteo de contraseña
 *     tags: [Sessions]
 *     responses:
 *       200: { description: Email enviado (si existe) }
 */
router.post("/password/forgot", requestPasswordReset);

/**
 * @openapi
 * /api/sessions/reset-password:
 *   post:
 *     summary: Restablecer contraseña con token
 *     tags: [Sessions]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [newPassword]
 *             properties:
 *               newPassword: { type: string }
 *     responses:
 *       200: { description: Contraseña actualizada }
 *       400: { description: Token inválido o datos inválidos }
 */
router.post("/reset-password", resetPassword);

export default router;
