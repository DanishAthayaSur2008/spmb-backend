import { Router } from "express";
import { TahapController } from "./tahap.controller";
import { authMiddleware } from "../../../middleware/auth";

const router = Router();
const tahapController = new TahapController();

// Admin update tahap
router.patch(
  "/:id",
  authMiddleware(["admin"]),
  (req, res) => tahapController.update(req, res)
);

export default router;
