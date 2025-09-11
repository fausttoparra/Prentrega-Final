// src/routes/adoption.router.js
import { Router } from "express";
import Adoption from "../models/adoption.js";
import Pet from "../models/pet.js";

const router = Router();

/**
 * @openapi
 * tags:
 *   - name: Adoptions
 *     description: Endpoints para gestionar adopciones
 */

/**
 * @openapi
 * /api/adoptions:
 *   get:
 *     summary: Listar todas las adopciones
 *     tags: [Adoptions]
 *     responses:
 *       200:
 *         description: Lista de adopciones
 */
router.get("/", async (_req, res) => {
  const list = await Adoption.find().lean();
  return res.status(200).json(list);
});

/**
 * @openapi
 * /api/adoptions/{aid}:
 *   get:
 *     summary: Obtener una adopción por ID
 *     tags: [Adoptions]
 *     parameters:
 *       - in: path
 *         name: aid
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Adopción encontrada }
 *       404: { description: No encontrada }
 */
router.get("/:aid", async (req, res) => {
  const a = await Adoption.findById(req.params.aid).lean();
  if (!a) return res.status(404).json({ error: "Adoption not found" });
  return res.status(200).json(a);
});

/**
 * @openapi
 * /api/adoptions:
 *   post:
 *     summary: Crear una adopción
 *     tags: [Adoptions]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [userId, petId]
 *             properties:
 *               userId: { type: string }
 *               petId:  { type: string }
 *     responses:
 *       201: { description: Adopción creada }
 *       400: { description: Datos inválidos }
 *       404: { description: Mascota no encontrada }
 *       409: { description: Mascota ya adoptada }
 */
router.post("/", async (req, res) => {
  const { userId, petId } = req.body || {};
  if (!userId || !petId) {
    return res.status(400).json({ error: "userId and petId required" });
  }

  const pet = await Pet.findById(petId);
  if (!pet) return res.status(404).json({ error: "Pet not found" });
  if (pet.adopted) return res.status(409).json({ error: "Pet already adopted" });

  const adoption = await Adoption.create({ user: userId, pet: petId });
  pet.adopted = true;
  await pet.save();

  // respuesta mínima para tests (id + refs)
  return res.status(201).json({
    _id: adoption._id.toString(),
    user: userId,
    pet: petId,
  });
});

/**
 * @openapi
 * /api/adoptions/{aid}:
 *   delete:
 *     summary: Eliminar una adopción
 *     tags: [Adoptions]
 *     parameters:
 *       - in: path
 *         name: aid
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       204: { description: Eliminada }
 *       404: { description: No encontrada }
 */
router.delete("/:aid", async (req, res) => {
  const a = await Adoption.findById(req.params.aid);
  if (!a) return res.status(404).json({ error: "Adoption not found" });

  await a.deleteOne();
  return res.status(204).send();
});

export default router;
