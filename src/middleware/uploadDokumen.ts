import multer from "multer";
import fs from "fs";
import path from "path";
import { AuthRequest } from "./auth"; // pastikan path benar

// MAX SIZE 2MB
const MAX_SIZE = 2 * 1024 * 1024;

// Allowed MIME types
const allowedMime = [
  "application/pdf",
  "image/jpeg",
  "image/jpg",
  "image/png",
];

// Storage config — dynamic folder: uploads/user_<id>/
const storage = multer.diskStorage({
  destination: (req: AuthRequest, file, cb) => {
    const userId = req.user?.id;

    if (!userId) return cb(new Error("User ID not ditemukan"), "");

    const userFolder = path.join("uploads", `user_${userId}`);

    // buat folder jika belum ada
    if (!fs.existsSync(userFolder)) {
      fs.mkdirSync(userFolder, { recursive: true });
    }

    cb(null, userFolder);
  },

  filename: (req, file, cb) => {
    const timestamp = Date.now();
    const ext = path.extname(file.originalname);
    const cleanName = file.originalname
      .replace(/\s+/g, "_")
      .replace(/[^a-zA-Z0-9._-]/g, "");

    cb(null, `${timestamp}_${cleanName}`);
  },
});

// File filter (validate MIME)
const fileFilter = (req: AuthRequest, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  if (!allowedMime.includes(file.mimetype)) {
    return cb(
      new Error(
        "Tipe file tidak diizinkan. Hanya PDF, JPG, JPEG, PNG yang diperbolehkan."
      )
    );
  }
  cb(null, true);
};

// Middleware multer
export const uploadDokumen = multer({
  storage,
  fileFilter,
  limits: { fileSize: MAX_SIZE },
}).single("file"); // <–– field name "file"
