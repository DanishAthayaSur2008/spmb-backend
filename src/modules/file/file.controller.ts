// src/modules/file/file.controller.ts

import { Request, Response } from "express";
import { FileService } from "./file.service";
import { AuthRequest } from "../../middleware/auth";

import path from "path";
import { safeJoin, fileExists } from "../../utils/pathHelper";

import {
  signMessage,
  buildMessageForFile,
  verifySignature,
} from "../../utils/signature";

const service = new FileService();
const UPLOAD_ROOT = path.join(process.cwd(), "uploads");

export class FileController {
  /**
   * GET /files/user
   * List semua file milik user login
   */
  async listUser(req: AuthRequest, res: Response) {
    try {
      const userId = req.user!.id;
      const data = await service.listUserFiles(userId);
      return res.json({ data });
    } catch (err: any) {
      return res.status(400).json({ error: err.message });
    }
  }

  /**
   * GET /files/download/:id
   * Stream / preview file (user / admin)
   */
  async streamFile(req: AuthRequest, res: Response) {
    try {
      const id = Number(req.params.id);
      if (isNaN(id)) return res.status(400).json({ error: "ID tidak valid" });

      const meta = await service.getFileMeta(id);

      const role = req.user!.role;
      const userId = req.user!.id;

      // User hanya bisa buka file miliknya; admin bebas
      if (meta.userId !== userId && role !== "admin") {
        return res.status(403).json({ error: "Akses ditolak" });
      }

      const abs = safeJoin(UPLOAD_ROOT, meta.filePath);
      if (!fileExists(abs)) {
        return res.status(404).json({ error: "File tidak ditemukan" });
      }

      res.setHeader(
        "Content-Disposition",
        `inline; filename="${path.basename(meta.filePath)}"`
      );

      return res.sendFile(abs);
    } catch (err: any) {
      return res.status(400).json({ error: err.message });
    }
  }

  /**
   * DELETE /files/delete/:id
   * Hapus file (hanya owner / admin)
   */
  async deleteFile(req: AuthRequest, res: Response) {
    try {
      const id = Number(req.params.id);
      if (isNaN(id)) return res.status(400).json({ error: "ID tidak valid" });

      const meta = await service.getFileMeta(id);
      const role = req.user!.role;
      const userId = req.user!.id;

      if (meta.userId !== userId && role !== "admin") {
        return res.status(403).json({ error: "Akses ditolak" });
      }

      await service.deleteFile(id);
      return res.json({ message: "File berhasil dihapus" });
    } catch (err: any) {
      return res.status(400).json({ error: err.message });
    }
  }

  /**
   * GET /files/admin/files
   * List semua file (ADMIN)
   */
  async adminList(req: AuthRequest, res: Response) {
    try {
      if (req.user!.role !== "admin") {
        return res.status(403).json({ error: "Akses ditolak" });
      }

      const limit = Number(req.query.limit ?? 100);
      const skip = Number(req.query.skip ?? 0);

      const data = await service.listAllFiles(limit, skip);
      return res.json({ data });
    } catch (err: any) {
      return res.status(400).json({ error: err.message });
    }
  }

  /**
   * POST /files/:id/signed
   * Generate Signed URL untuk preview file tanpa JWT
   */
  async generateSignedUrl(req: AuthRequest, res: Response) {
    try {
      const id = Number(req.params.id);
      if (isNaN(id)) return res.status(400).json({ error: "ID tidak valid" });

      const meta = await service.getFileMeta(id);

      const role = req.user!.role;
      const userId = req.user!.id;

      // hanya owner atau admin yang boleh generate
      if (meta.userId !== userId && role !== "admin") {
        return res.status(403).json({ error: "Akses ditolak" });
      }

      const ttlQuery = Number(
        req.query.ttl ?? process.env.SIGNED_URL_TTL_SECONDS ?? 3600
      );
      const ttl = Math.min(Math.max(ttlQuery, 30), 86400); // 30s - 24h

      const now = Math.floor(Date.now() / 1000);
      const exp = now + ttl;

      const secret = process.env.SIGNING_SECRET;
      if (!secret) {
        return res.status(500).json({ error: "SIGNING_SECRET belum diset" });
      }

      const message = buildMessageForFile(id, exp);
      const sig = signMessage(secret, message);

      const base =
        process.env.APP_URL?.replace(/\/$/, "") ??
        "http://localhost:5000";

      const url = `${base}/files/view/${id}?sig=${sig}&exp=${exp}`;

      return res.json({ url, expiresAt: exp });
    } catch (err: any) {
      return res.status(400).json({ error: err.message });
    }
  }

  /**
   * GET /files/view/:id
   * PUBLIC — preview file via signed URL (tanpa login)
   */
  async viewSignedFile(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      if (isNaN(id)) return res.status(400).send("ID tidak valid");

      const sig = String(req.query.sig || "");
      const exp = Number(req.query.exp || "0");

      if (!sig || !exp) {
        return res.status(400).send("Signature atau expiry tidak ada");
      }

      const now = Math.floor(Date.now() / 1000);
      if (now > exp) {
        return res.status(410).send("Signed URL sudah kadaluarsa");
      }

      const secret = process.env.SIGNING_SECRET;
      if (!secret) {
        return res.status(500).send("SIGNING_SECRET belum diset");
      }

      const message = buildMessageForFile(id, exp);

      let ok = false;
      try {
        ok = verifySignature(secret, message, sig);
      } catch {
        ok = false;
      }

      if (!ok) {
        return res.status(403).send("Signature tidak valid");
      }

      const meta = await service.getFileMeta(id);
      const abs = safeJoin(UPLOAD_ROOT, meta.filePath);

      if (!fileExists(abs)) {
        return res.status(404).send("File tidak ditemukan");
      }

      res.setHeader(
        "Content-Disposition",
        `inline; filename="${path.basename(meta.filePath)}"`
      );
      return res.sendFile(abs);
    } catch (err: any) {
      return res.status(500).send("Server error: " + err.message);
    }
  }
}
