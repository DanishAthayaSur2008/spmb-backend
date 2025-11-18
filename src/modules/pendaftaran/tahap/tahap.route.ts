import { Router } from "express";
import { TahapUserController } from "./tahap.controller";
import { authMiddleware } from "../../../middleware/auth";

const router = Router();
const controller = new TahapUserController();

router.get("/", authMiddleware(["user"]), (req, res) => controller.getTahap(req, res));

export default router;
