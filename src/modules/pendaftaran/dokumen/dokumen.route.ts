// src/modules/user/dokumen/dokumen.route.ts
import { Router } from "express";
import { DokumenController } from "./dokumen.controller";
import { authMiddleware } from "../../../middleware/auth";
import { uploadDokumen } from "../../../middleware/uploadDokumen"; // middleware multer

const router = Router();
const controller = new DokumenController();

// Upload file
router.post(
  "/upload/:kode",
  authMiddleware(["user"]),
  (req, res, next) =>
    uploadDokumen(req, res, (err) => {
      if (err) {
        return res.status(400).json({ error: err.message });
      }
      next();
    }),
  (req, res) => controller.upload(req, res)
);

// List dokumen user
router.get(
  "/",
  authMiddleware(["user"]),
  (req, res) => controller.listUserDocs(req, res)
);

// Detail dokument tertentu
router.get(
  "/:id",
  authMiddleware(["user", "admin"]),
  (req, res) => controller.getOne(req, res)
);

export default router;
