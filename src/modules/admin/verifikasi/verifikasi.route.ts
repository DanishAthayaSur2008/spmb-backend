import { Router } from "express";
import { VerifikasiController } from "./verifikasi.controller";
import { authMiddleware } from "../../../middleware/auth";

const router = Router();
const verifikasiController = new VerifikasiController();

// Admin menerima pendaftar (tidak butuh catatan)
router.patch(
  "/:id/setujui",
  authMiddleware(["admin"]),
  (req, res) => verifikasiController.setujui(req, res)
);

// Admin menolak pendaftar (catatan wajib)
router.patch(
  "/:id/tolak",
  authMiddleware(["admin"]),
  (req, res) => verifikasiController.tolak(req, res)
);

export default router;
