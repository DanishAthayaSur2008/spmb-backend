import { Router } from "express";
import { PengumumanController } from "./pengumuman.controller";
import { authMiddleware } from "../../../middleware/auth";

const router = Router();
const controller = new PengumumanController();

// PATCH admin menentukan pengumuman akhir
router.patch("/:id", authMiddleware(["admin"]), (req, res) =>
  controller.setPengumuman(req, res)
);

export default router;
