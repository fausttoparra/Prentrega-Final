// src/controllers/sessions.controller.js
import crypto from "crypto";
import { signToken, cookieName } from "../utils/jwt.js";
import { mailer } from "../config/mailer.js";
import UserRepository from "../repositories/user.repository.js";
import ResetTokenRepository from "../repositories/resetToken.repository.js";
import UserDTO from "../dto/user.dto.js";

const userRepo = new UserRepository();
const resetRepo = new ResetTokenRepository();

const normalizeEmail = (email) => (email || "").toString().trim().toLowerCase();

/** POST /api/sessions/register */
export const register = async (req, res) => {
  try {
    let { first_name, last_name, email, password, role } = req.body || {};
    if (!first_name || !last_name || !email || !password) {
      return res.status(400).json({ status: "error", error: "Datos incompletos" });
    }

    email = normalizeEmail(email);
    const exists = await userRepo.findByEmail(email);
    if (exists) {
      return res.status(400).json({ status: "error", error: "Email ya registrado" });
    }

    const user = await userRepo.create({ first_name, last_name, email, password, role });
    return res.status(201).json({ status: "success", payload: new UserDTO(user) });
  } catch (e) {
    return res.status(500).json({ status: "error", error: e.message });
  }
};

/** POST /api/sessions/login */
export const login = async (req, res) => {
  try {
    let { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ status: "error", error: "Datos incompletos" });
    }

    email = normalizeEmail(email);
    const user = await userRepo.findByEmail(email);
    if (!user) return res.status(401).json({ status: "error", error: "Credenciales inválidas" });

    const ok = await user.comparePassword(password);
    if (!ok) return res.status(401).json({ status: "error", error: "Credenciales inválidas" });

    const token = signToken({ id: user._id, role: user.role, email: user.email }, "24h");

    const isProd = process.env.NODE_ENV === "production";
    res
      .cookie(cookieName, token, {
        httpOnly: true,
        sameSite: "lax",
        secure: isProd, // true en prod (HTTPS)
        maxAge: 24 * 60 * 60 * 1000,
      })
      .json({ status: "success", payload: new UserDTO(user) });
  } catch (e) {
    return res.status(500).json({ status: "error", error: e.message });
  }
};

/** GET /api/sessions/current (requiere passport 'current') */
export const current = async (req, res) => {
  if (!req.user) return res.status(401).json({ status: "error", error: "No autenticado" });
  return res.json({ status: "success", payload: new UserDTO(req.user) });
};

/** POST /api/sessions/logout */
export const logout = async (_req, res) => {
  res.clearCookie(cookieName, { httpOnly: true, sameSite: "lax" }).json({ status: "success" });
};

/** POST /api/sessions/request-password-reset */
export const requestPasswordReset = async (req, res) => {
  try {
    const email = normalizeEmail(req.body?.email);
    if (!email) return res.status(400).json({ status: "error", error: "Email requerido" });

    const user = await userRepo.findByEmail(email);

    // Respondemos igual para no revelar si el email existe o no
    if (user) {
      await resetRepo.deleteAllForUser(user._id);

      const rawToken = crypto.randomBytes(32).toString("hex");
      const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1h

      const record = await resetRepo.create({ userId: user._id, tokenHash, expiresAt });

      const base = process.env.BASE_URL || "http://localhost:8080";
      const resetLink = `${base}/api/sessions/reset-password?token=${rawToken}&uid=${user._id}`;

      try {
        await mailer.sendMail({
          from: `"Ecommerce" <${process.env.SMTP_USER}>`,
          to: user.email,
          subject: "Restablecer contraseña",
          html: `
            <p>Hola ${user.first_name || ""},</p>
            <p>Solicitaste restablecer tu contraseña. Este enlace expira en 1 hora.</p>
            <p><a href="${resetLink}">Restablecer contraseña</a></p>
          `,
        });
      } catch (mailErr) {
        // Si falla el correo, igual no exponemos información sensible
        console.error("❌ Error enviando email de reset:", mailErr.message);
      }

      return res.json({
        status: "success",
        message: "Si el email existe, enviamos un enlace.",
        id: record._id,
      });
    }

    return res.json({ status: "success", message: "Si el email existe, enviamos un enlace." });
  } catch (e) {
    return res.status(500).json({ status: "error", error: e.message });
  }
};

/** POST /api/sessions/reset-password?token=...&uid=...  body: { newPassword } */
export const resetPassword = async (req, res) => {
  try {
    const token = (req.query?.token || "").toString();
    const uid = (req.query?.uid || "").toString();
    const newPassword = (req.body?.newPassword || "").toString();

    if (!token || !uid || !newPassword) {
      return res.status(400).json({ status: "error", error: "Datos inválidos" });
    }

    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
    const valid = await resetRepo.findValid({ tokenHash, userId: uid });
    if (!valid) {
      return res.status(400).json({ status: "error", error: "Token inválido/expirado" });
    }

    const user = await userRepo.findById(uid);
    if (!user) return res.status(404).json({ status: "error", error: "Usuario no encontrado" });

    const isSame = await user.comparePassword(newPassword);
    if (isSame) {
      return res.status(400).json({ status: "error", error: "No puedes usar la misma contraseña" });
    }

    await userRepo.updatePassword(uid, newPassword);
    await resetRepo.deleteById(valid._id);

    return res.json({ status: "success", message: "Contraseña actualizada" });
  } catch (e) {
    return res.status(500).json({ status: "error", error: e.message });
  }
};
