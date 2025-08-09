import crypto from 'crypto';
import { signToken, cookieName } from '../utils/jwt.js';
import { mailer } from '../config/mailer.js';
import UserRepository from '../repositories/user.repository.js';
import ResetTokenRepository from '../repositories/resetToken.repository.js';
import UserDTO from '../dto/user.dto.js';

const userRepo = new UserRepository();
const resetRepo = new ResetTokenRepository();

export const register = async (req, res) => {
  try {
    const { first_name, last_name, email, password, role } = req.body;
    const exists = await userRepo.findByEmail(email);
    if (exists) return res.status(400).json({ status: 'error', error: 'Email ya registrado' });

    const user = await userRepo.create({ first_name, last_name, email, password, role });
    res.status(201).json({ status: 'success', payload: new UserDTO(user) });
  } catch (e) {
    res.status(500).json({ status: 'error', error: e.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await userRepo.findByEmail(email);
    if (!user) return res.status(401).json({ status: 'error', error: 'Credenciales inválidas' });

    const ok = await user.comparePassword(password);
    if (!ok) return res.status(401).json({ status: 'error', error: 'Credenciales inválidas' });

    const token = signToken({ id: user._id, role: user.role, email: user.email }, '24h');
    res
      .cookie(cookieName, token, {
        httpOnly: true,
        sameSite: 'lax',
        // secure: true, // habilitar en prod con HTTPS
        maxAge: 24 * 60 * 60 * 1000,
      })
      .json({ status: 'success', payload: new UserDTO(user) });
  } catch (e) {
    res.status(500).json({ status: 'error', error: e.message });
  }
};

export const current = async (req, res) => {
  // req.user viene de passport 'current'
  return res.json({ status: 'success', payload: new UserDTO(req.user) });
};

export const logout = async (_req, res) => {
  res.clearCookie(cookieName).json({ status: 'success' });
};

// -------- Password Reset --------
export const requestPasswordReset = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await userRepo.findByEmail(email);
    // Para no filtrar si existe/no existe, devolvemos success igual
    if (user) {
      // invalidar anteriores
      await resetRepo.deleteAllForUser(user._id);
      // crear token simple + hash
      const rawToken = crypto.randomBytes(32).toString('hex');
      const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');

      const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1h
      const record = await resetRepo.create({ userId: user._id, tokenHash, expiresAt });

      const base = process.env.BASE_URL || 'http://localhost:8080';
      const resetLink = `${base}/api/sessions/reset-password?token=${rawToken}&uid=${user._id}`;

      await mailer.sendMail({
        from: `"Ecommerce" <${process.env.SMTP_USER}>`,
        to: user.email,
        subject: 'Restablecer contraseña',
        html: `
          <p>Hola ${user.first_name},</p>
          <p>Solicitaste restablecer tu contraseña. Este enlace expira en 1 hora.</p>
          <a href="${resetLink}">Restablecer contraseña</a>
        `,
      });

      res.json({ status: 'success', message: 'Si el email existe, enviamos un enlace.' , id: record._id });
    } else {
      res.json({ status: 'success', message: 'Si el email existe, enviamos un enlace.' });
    }
  } catch (e) {
    res.status(500).json({ status: 'error', error: e.message });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const { token, uid } = req.query;
    const { newPassword } = req.body;
    if (!token || !uid || !newPassword)
      return res.status(400).json({ status: 'error', error: 'Datos inválidos' });

    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const valid = await resetRepo.findValid({ tokenHash, userId: uid });
    if (!valid) return res.status(400).json({ status: 'error', error: 'Token inválido/expirado' });

    const user = await userRepo.findById(uid);
    if (!user) return res.status(404).json({ status: 'error', error: 'Usuario no encontrado' });

    // Evitar misma contraseña
    const isSame = await user.comparePassword(newPassword);
    if (isSame) return res.status(400).json({ status: 'error', error: 'No puedes usar la misma contraseña' });

    await userRepo.updatePassword(uid, newPassword);
    await resetRepo.deleteById(valid._id);

    res.json({ status: 'success', message: 'Contraseña actualizada' });
  } catch (e) {
    res.status(500).json({ status: 'error', error: e.message });
  }
};
