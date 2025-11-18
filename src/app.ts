import express, { Application } from "express";
import helmet from "helmet";
import cors from "cors";
import morgan from "morgan";
import { rateLimit } from "express-rate-limit";


import authRoutes from "./modules/auth/auth.route";
import draftRoutes from "./modules/pendaftaran/draft/draft.route";
import finalRoutes from "./modules/pendaftaran/final/final.route";
import dokumenRoutes from "./modules/pendaftaran/dokumen/dokumen.route";
import verifikasiRoutes from "./modules/admin/verifikasi/verifikasi.route";
import tahapRoutes from "./modules/admin/tahap/tahap.route";
import tahapUserRoutes from "./modules/pendaftaran/tahap/tahap.route";
import notificationRoutes from "./modules/notification/notification.route";
import dashboardAdminRoutes from "./modules/admin/dashboard/dashboard.route";
import pendafarRoutes from "./modules/admin/pendaftar/pendaftar.route";
import tahapListRoutes from "./modules/admin/tahap/tahapList.route";
import pengumumanRoutes from "./modules/admin/pengumuman/pengumuman.route";
import fileRoutes from "./modules/file/file.route";
const app: Application = express();

// Middleware
app.use(helmet());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:5000",
  credentials: true,
}));
// Routes
app.use("/auth", authRoutes);
app.use("/pendaftaran/draft", draftRoutes);
app.use("/pendaftaran/final", finalRoutes);
app.use("/pendaftaran/dokumen", dokumenRoutes);
app.use("/admin/verifikasi", verifikasiRoutes);
app.use("/admin/tahap", tahapRoutes);
app.use("/pendaftaran/tahap", tahapUserRoutes);
app.use("/notifications", notificationRoutes);
app.use("/admin/dashboard", dashboardAdminRoutes);

app.use("/admin/pendaftar", pendafarRoutes);
app.use("/admin/tahap/list", tahapListRoutes);
app.use("/admin/pengumuman", pengumumanRoutes);
app.use("/files", fileRoutes);
// Root
app.get("/", (req, res) => {
  res.json({ message: "Backend SPMB berjalan dengan baik!" });
});

export default app;
