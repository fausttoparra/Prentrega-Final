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

router.post("/register", register);
router.post("/login", login);
router.get("/current", requireAuth, current);
router.post("/logout", logout);

// password reset
router.post("/password/forgot", requestPasswordReset);
router.post("/reset-password", resetPassword);

export default router;
