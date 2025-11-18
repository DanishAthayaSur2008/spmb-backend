import { Router } from "express";
import { PendaftarController } from "./pendaftar.controller";
import { authMiddleware } from "../../../middleware/auth";

const router = Router();
const controller = new PendaftarController();

// GET list: ?status=DITUNDA|DITERIMA|DITOLAK
router.get("/", authMiddleware(["admin"]), (req, res) => controller.list(req, res));

// GET detail by id
router.get("/:id", authMiddleware(["admin"]), (req, res) => controller.detail(req, res));

// PATCH approve
router.patch("/:id/setujui", authMiddleware(["admin"]), (req, res) => controller.setujui(req, res));

// PATCH reject with catatan in body { catatan: "..." }
router.patch("/:id/tolak", authMiddleware(["admin"]), (req, res) => controller.tolak(req, res));

export default router;
