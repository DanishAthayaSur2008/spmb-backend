// src/modules/file/file.service.ts
import prisma from "../../prisma/client";
import fs from "fs";
import path from "path";
import { safeJoin, fileExists } from "../../utils/pathHelper";

const UPLOAD_ROOT = path.join(process.cwd(), "uploads");

export class FileService {
  // list files for a user (minimal info)
  async listUserFiles(userId: number) {
    return prisma.dokumenUpload.findMany({
      where: { userId },
      include: { definisi: true },
      orderBy: { createdAt: "desc" },
    });
  }

  // list all files (admin)
  async listAllFiles(limit = 100, skip = 0) {
    return prisma.dokumenUpload.findMany({
      include: { definisi: true, pendaftaranFinal: { include: { user: { select: { id: true, name: true } } } } },
      orderBy: { createdAt: "desc" },
      take: limit,
      skip,
    });
  }

  // get single file metadata by id
  async getFileMeta(id: number) {
    const rec = await prisma.dokumenUpload.findUnique({ where: { id }, include: { definisi: true } });
    if (!rec) throw new Error("File metadata tidak ditemukan");
    return rec;
  }

  // delete file by id (removes file from disk + DB)
  async deleteFile(id: number) {
    const rec = await this.getFileMeta(id);
    const abs = safeJoin(UPLOAD_ROOT, rec.filePath);
    // rm file if exists
    if (fileExists(abs)) {
      try { fs.unlinkSync(abs); } catch (e) { /* ignore but log maybe */ }
    }
    // delete DB record
    await prisma.dokumenUpload.delete({ where: { id } });
    return true;
  }

  // download/stream will be handled in controller using safeJoin
}
