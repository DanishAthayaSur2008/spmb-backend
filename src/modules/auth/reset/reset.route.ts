// src/modules/auth/reset/reset.route.ts
import { Router } from "express";
import { ResetController } from "./reset.controller";
import { rateLimit } from "express-rate-limit";


const router = Router();
const controller = new ResetController();

// rate limit (reuse policy you had)
const forgotPasswordLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 jam
  max: 3,
  message: { error: "Terlalu banyak permintaan reset password. Coba lagi setelah 1 jam." },
  standardHeaders: true,
  legacyHeaders: false,
});

// POST request to request reset
router.post("/forgot", forgotPasswordLimiter, (req, res) => controller.forgot(req, res));

// GET form page (backend HTML)
router.get("/reset-password", (req, res) => controller.renderResetForm(req, res));

// POST reset (form submit or API)
router.post("/", (req, res) => controller.reset(req, res));

export default router;
