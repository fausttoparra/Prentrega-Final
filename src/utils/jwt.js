// src/utils/jwt.js
import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

const { JWT_SECRET, COOKIE_NAME } = process.env;

if (!JWT_SECRET) {
  console.warn("⚠️ Falta JWT_SECRET en .env, los tokens no funcionarán correctamente");
}

/**
 * Generar un token JWT
 * @param {Object} payload - Datos a firmar
 * @param {String} expiresIn - Tiempo de expiración (default: 1h)
 * @returns {String} token JWT
 */
export const signToken = (payload, expiresIn = "1h") => {
  if (!JWT_SECRET) throw new Error("❌ JWT_SECRET no configurado");
  return jwt.sign(payload, JWT_SECRET, { expiresIn });
};

/**
 * Verificar un token JWT
 * @param {String} token - JWT a verificar
 * @returns {Object|null} payload decodificado o null si falla
 */
export const verifyToken = (token) => {
  if (!JWT_SECRET) throw new Error("❌ JWT_SECRET no configurado");
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (err) {
    return null; // más seguro que tirar excepción
  }
};

// Nombre de la cookie usada para guardar el JWT
export const cookieName = COOKIE_NAME || "token";
