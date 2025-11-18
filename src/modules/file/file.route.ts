import { Router } from "express";
import { FileController } from "./file.controller";
import { authMiddleware } from "../../middleware/auth";

const router = Router();
const controller = new FileController();

router.get("/user", authMiddleware(["user", "admin"]), (req, res) =>
  controller.listUser(req, res)
);

// JWT-protected download
router.get("/download/:id", authMiddleware(["user", "admin"]), (req, res) =>
  controller.streamFile(req, res)
);

// Delete file
router.delete("/delete/:id", authMiddleware(["user", "admin"]), (req, res) =>
  controller.deleteFile(req, res)
);

// Generate Signed URL (owner/admin)
router.post("/:id/signed", authMiddleware(["user", "admin"]), (req, res) =>
  controller.generateSignedUrl(req, res)
);

// Admin list
router.get("/admin/files", authMiddleware(["admin"]), (req, res) =>
  controller.adminList(req, res)
);

// Public signed URL viewer
router.get("/view/:id", (req, res) =>
  controller.viewSignedFile(req, res)
);

export default router;
