import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;

if (!SMTP_HOST || !SMTP_PORT || !SMTP_USER || !SMTP_PASS) {
  console.warn("⚠️ Falta configuración SMTP en .env, el mailer puede no funcionar");
}

export const mailer = nodemailer.createTransport({
  host: SMTP_HOST || "smtp.gmail.com",
  port: Number(SMTP_PORT) || 587,
  secure: false, // true solo si usás puerto 465
  auth: {
    user: SMTP_USER,
    pass: SMTP_PASS,
  },
});

// Verifica la conexión al iniciar (opcional pero recomendado)
mailer.verify()
  .then(() => console.log("✅ Mailer listo para enviar correos"))
  .catch((err) => console.error("❌ Error en configuración de mailer:", err.message));
