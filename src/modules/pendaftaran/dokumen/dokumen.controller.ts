// src/modules/user/dokumen/dokumen.controller.ts
import { Request, Response } from "express";
import { DokumenService } from "./dokumen.service";
import { AuthRequest } from "../../../middleware/auth";
import path from "path";

const dokumenService = new DokumenService();

export class DokumenController {
  /**
   * Upload dokumen user
   * Path: POST /user/dokumen/upload/:kode
   * Body: multipart/form-data (file)
   */
  async upload(req: AuthRequest, res: Response) {
    try {
      const userId = req.user!.id;

      if (!req.file) {
        return res
          .status(400)
          .json({ error: "File wajib dikirim. Gunakan key: file" });
      }

      const kodeDokumen = req.params.kode;
      if (!kodeDokumen) {
        return res.status(400).json({ error: "Kode dokumen tidak ditemukan" });
      }

      // apakah user mengirim ?replace=true
      const replace = req.query.replace === "true";

      // normalisasi path
      const rawPath = req.file.path.replace(/\\/g, "/");
      const relPath = path
        .relative(process.cwd(), rawPath)
        .replace(/\\/g, "/");

      const saved = await dokumenService.uploadDokumen(
        userId,
        kodeDokumen,
        relPath,
        replace
      );

      return res.status(201).json({
        message: "Upload dokumen berhasil",
        dokumen: saved,
      });
    } catch (err: any) {
      return res.status(400).json({ error: err.message || "Upload gagal" });
    }
  }

  /**
   * GET semua dokumen user
   */
  async listUserDocs(req: AuthRequest, res: Response) {
    try {
      const userId = req.user!.id;
      const data = await dokumenService.listDokumenUser(userId);
      return res.json({ data });
    } catch (err: any) {
      return res.status(400).json({ error: err.message });
    }
  }

  /**
   * Admin dan user ambil detail dokumen tertentu
   */
  async getOne(req: AuthRequest, res: Response) {
    try {
      const id = Number(req.params.id);
      if (Number.isNaN(id)) {
        return res.status(400).json({ error: "ID tidak valid" });
      }

      const data = await dokumenService.getDokumen(id);
      return res.json({ data });
    } catch (err: any) {
      return res.status(400).json({ error: err.message });
    }
  }
}
