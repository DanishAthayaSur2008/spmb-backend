import multer from "multer";
import path from "path";
import fs from "fs";
import { AuthRequest } from "./auth";

export const createMulter = () => {
  const rootUpload = path.join(__dirname, "../../uploads");

  if (!fs.existsSync(rootUpload)) {
    fs.mkdirSync(rootUpload, { recursive: true });
  }

  const storage = multer.diskStorage({
    destination: function (req, file, cb) {
      const authReq = req as AuthRequest;
      const userId = authReq.user!.id;
      const tahunAjaran = new Date().getFullYear();

      const folderPath = path.join(rootUpload, `${tahunAjaran}`, `${userId}`);

      if (!fs.existsSync(folderPath)) {
        fs.mkdirSync(folderPath, { recursive: true });
      }

      cb(null, folderPath);
    },
    filename: function (req, file, cb) {
      const ext = path.extname(file.originalname);
      const timestamp = Date.now();
      cb(null, `${timestamp}${ext}`);
    },
  });

  return multer({ storage });
};
