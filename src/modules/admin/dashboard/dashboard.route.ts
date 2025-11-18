import { Router } from "express";
import { DashboardAdminController } from "./dashboard.controller";
import { authMiddleware } from "../../../middleware/auth";

const router = Router();
const controller = new DashboardAdminController();

// Dashboard Summary
router.get("/summary", authMiddleware(["admin"]), (req, res) =>
  controller.summary(req, res)
);

// Statistik provinsi
router.get("/statistik-provinsi", authMiddleware(["admin"]), (req, res) =>
  controller.statistikProvinsi(req, res)
);

// Pendaftar terbaru
router.get("/pendaftar-terbaru", authMiddleware(["admin"]), (req, res) =>
  controller.pendaftarTerbaru(req, res)
);

export default router;
