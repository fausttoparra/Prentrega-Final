// src/routes/users.router.js
import { Router } from "express";
import User from "../models/user.js";

const router = Router();

/**
 * @openapi
 * tags:
 *   - name: Users
 *     description: Operaciones de usuarios
 */

/**
 * @openapi
 * /api/users:
 *   get:
 *     summary: Listar usuarios
 *     tags: [Users]
 *     responses:
 *       200:
 *         description: Lista de usuarios
 */
router.get("/", async (_req, res) => {
  try {
    const users = await User.find().select("-password").lean();
    return res.status(200).json(users);
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
});

/**
 * @openapi
 * /api/users:
 *   post:
 *     summary: Crear usuario
 *     tags: [Users]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/CreateUserDTO' }
 *     responses:
 *       201: { description: Usuario creado }
 *       400: { description: Datos incompletos o email ya registrado }
 */
router.post("/", async (req, res) => {
  try {
    const { first_name, last_name, email, password, role } = req.body || {};
    if (!first_name || !last_name || !email || !password) {
      return res.status(400).json({ error: "Datos incompletos" });
    }
    const exists = await User.findOne({ email: email.toLowerCase().trim() }).lean();
    if (exists) return res.status(400).json({ error: "Email ya registrado" });

    const user = await User.create({
      first_name,
      last_name,
      email: email.toLowerCase().trim(),
      password,
      role,
    });
    // toJSON del modelo oculta password
    return res.status(201).json(user);
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
});

/**
 * @openapi
 * /api/users/{uid}:
 *   get:
 *     summary: Obtener usuario por ID
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: uid
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Usuario }
 *       404: { description: No encontrado }
 */
router.get("/:uid", async (req, res) => {
  try {
    const user = await User.findById(req.params.uid).select("-password").lean();
    if (!user) return res.status(404).json({ error: "User not found" });
    return res.status(200).json(user);
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
});

/**
 * @openapi
 * /api/users/{uid}:
 *   put:
 *     summary: Actualizar usuario
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: uid
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/User' }
 *     responses:
 *       200: { description: Actualizado }
 *       404: { description: No encontrado }
 */
router.put("/:uid", async (req, res) => {
  try {
    // no permitir actualizar password por acá
    const { password, ...rest } = req.body || {};
    const user = await User.findByIdAndUpdate(req.params.uid, rest, {
      new: true,
    })
      .select("-password")
      .lean();
    if (!user) return res.status(404).json({ error: "User not found" });
    return res.status(200).json(user);
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
});

/**
 * @openapi
 * /api/users/{uid}:
 *   delete:
 *     summary: Eliminar usuario
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: uid
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       204: { description: Eliminado }
 *       404: { description: No encontrado }
 */
router.delete("/:uid", async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.uid).lean();
    if (!user) return res.status(404).json({ error: "User not found" });
    return res.status(204).send();
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
});

export default router;
