import prisma from "../../../prisma/client";
import { NotificationService } from "../../notification/notification.service";

const notificationService = new NotificationService();

export class VerifikasiService {
  async setujui(pendaftaranFinalId: number, adminId: number) {
    // Ambil data final
    const finalData = await prisma.pendaftaranFinal.findUnique({
      where: { id: pendaftaranFinalId }
    });

    if (!finalData) {
      throw new Error("Data pendaftaran tidak ditemukan.");
    }

    // Update status final → DITERIMA
    const updated = await prisma.pendaftaranFinal.update({
      where: { id: pendaftaranFinalId },
      data: { status: "DITERIMA" }
    });

    // Simpan catatan verifikasi (tanpa catatan)
    await prisma.catatanVerifikasi.create({
      data: {
        adminId,
        pendaftaranFinalId,
        tindakan: "TERIMA",
        catatan: null
      }
    });

    // Kirim notifikasi ke user
    await notificationService.create(
      finalData.userId,
      "Pendaftaran Diterima",
      "Selamat! Pendaftaran kamu telah diterima dan lolos seleksi berkas."
    );

    return updated;
  }

  async tolak(pendaftaranFinalId: number, adminId: number, catatan: string) {
    if (!catatan || catatan.trim() === "") {
      throw new Error("Catatan wajib diisi saat menolak.");
    }

    const finalData = await prisma.pendaftaranFinal.findUnique({
      where: { id: pendaftaranFinalId }
    });

    if (!finalData) {
      throw new Error("Data pendaftaran tidak ditemukan.");
    }

    // Update status final → DITOLAK
    const updated = await prisma.pendaftaranFinal.update({
      where: { id: pendaftaranFinalId },
      data: { status: "DITOLAK" }
    });

    // Simpan catatan
    await prisma.catatanVerifikasi.create({
      data: {
        adminId,
        pendaftaranFinalId,
        tindakan: "TOLAK",
        catatan
      }
    });

    // Kirim notifikasi ke user
    await notificationService.create(
      finalData.userId,
      "Pendaftaran Ditolak",
      `Pendaftaran kamu ditolak. Catatan: ${catatan}`
    );

    return updated;
  }
}
