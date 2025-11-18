import { Router } from "express";
import { DraftController } from "./draft.controller";
import { authMiddleware } from "../../../middleware/auth";

const router = Router();
const draftController = new DraftController();

// Ambil draft user
router.get(
  "/",
  authMiddleware(["user"]),
  (req, res) => draftController.getDraft(req, res)
);

// Auto-save draft
router.patch(
  "/",
  authMiddleware(["user"]),
  (req, res) => draftController.autoSave(req, res)
);

export default router;
