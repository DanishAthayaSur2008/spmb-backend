import { Router } from "express";
import { FinalController } from "./final.controller";
import { authMiddleware } from "../../../middleware/auth";

const router = Router();
const finalController = new FinalController();

// SUBMIT FINAL (hanya user yang boleh)
router.post(
  "/",
  authMiddleware(["user"]),
  (req, res) => finalController.submitFinal(req, res)
);

export default router;
