import { Router } from "express";
import { AuthController } from "./auth.controller";

const router = Router();
const authController = new AuthController();

// ROUTES
router.post("/register", (req, res) =>
  authController.registerUser(req, res)
);

router.post("/login", (req, res) =>
  authController.loginUser(req, res)
);

router.post("/admin/login", (req, res) =>
  authController.loginAdmin(req, res)
);

export default router;
