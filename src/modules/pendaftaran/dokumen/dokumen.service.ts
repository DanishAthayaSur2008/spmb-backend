// src/modules/user/dokumen/dokumen.service.ts
import prisma from "../../../prisma/client";
import fs from "fs";
import path from "path";
import { safeJoin, fileExists } from "../../../utils/pathHelper";

const UPLOAD_ROOT = path.join(process.cwd(), "uploads");

export class DokumenService {
  /**
   * Upload dokumen + optional replace (hapus file lama jika ada)
   * @param userId
   * @param kodeDokumen
   * @param filePath
   * @param replace
   * @returns dokumenUpload
   */
  async uploadDokumen(
    userId: number,
    kodeDokumen: string,
    filePath: string,
    replace = false
  ) {
    // pastikan dokumenDefinisi ada
    const definisi = await prisma.dokumenDefinisi.findUnique({
      where: { kode: kodeDokumen },
    });

    if (!definisi) {
      throw new Error("Kode dokumen tidak valid.");
    }

    // jika replace = true → hapus file lama
    if (replace) {
      const existing = await prisma.dokumenUpload.findFirst({
        where: { userId, dokumenDefinisiId: definisi.id },
      });

      if (existing) {
        const abs = safeJoin(UPLOAD_ROOT, existing.filePath);
        if (fileExists(abs)) {
          try {
            fs.unlinkSync(abs);
          } catch (err) {
            console.warn("Gagal menghapus file lama:", err);
          }
        }

        await prisma.dokumenUpload.delete({
          where: { id: existing.id },
        });
      }
    }

    // simpan file baru ke DB
    const created = await prisma.dokumenUpload.create({
      data: {
        userId,
        dokumenDefinisiId: definisi.id,
        filePath,
      },
    });

    return created;
  }

  /**
   * Ambil semua dokumen milik user tertentu
   */
  async listDokumenUser(userId: number) {
    return prisma.dokumenUpload.findMany({
      where: { userId },
      include: { definisi: true },
      orderBy: { createdAt: "desc" },
    });
  }

  /**
   * Ambil metadata dokumen berdasarkan id
   */
  async getDokumen(id: number) {
    const doc = await prisma.dokumenUpload.findUnique({
      where: { id },
      include: { definisi: true },
    });

    if (!doc) throw new Error("Dokumen tidak ditemukan.");

    return doc;
  }
}
