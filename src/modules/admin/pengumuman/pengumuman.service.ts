import prisma from "../../../prisma/client";
import { NotificationService } from "../../notification/notification.service";

const notificationService = new NotificationService();

// Urutan tahap strict
const TAHAP_ORDER = [
  "seleksi_berkas",
  "tes_akademik",
  "wawancara",
  "tes_psikotest",
  "home_visit",
  "pengumuman"
];

export class PengumumanService {
  /**
   * Admin menentukan kelulusan akhir (LOLOS / TIDAK_LOLOS) pada tahap pengumuman.
   * Wajib tulis catatan.
   * Strict mode: hanya bisa menilai jika semua tahap sebelumnya LOLOS.
   */
  async setPengumuman(pendaftaranFinalId: number, adminId: number, status: string, catatan: string) {
    if (!catatan || catatan.trim() === "") {
      throw new Error("Catatan wajib diisi untuk pengumuman akhir.");
    }

    if (status !== "LOLOS" && status !== "TIDAK_LOLOS") {
      throw new Error("Status pengumuman harus LOLOS atau TIDAK_LOLOS.");
    }

    // Ambil semua tahap peserta
    const tahapList = await prisma.tahapPendaftaran.findMany({
      where: { pendaftaranFinalId }
    });

    if (!tahapList || tahapList.length === 0) {
      throw new Error("Data tahap tidak ditemukan.");
    }

    // STRICT VALIDATION: semua tahap sebelum 'pengumuman' harus LOLOS
    for (let i = 0; i < TAHAP_ORDER.length - 1; i++) {
      const nama = TAHAP_ORDER[i];
      const t = tahapList.find((x) => x.tahapName === nama);
      if (!t) throw new Error(`Tahap ${nama} belum dibuat.`);
      if (t.status !== "LOLOS") {
        throw new Error(`Tidak dapat membuat pengumuman. Tahap '${nama}' belum LOLOS.`);
      }
    }

    // Ambil tahap pengumuman
    const tahapPengumuman = tahapList.find((t) => t.tahapName === "pengumuman");
    if (!tahapPengumuman) {
      throw new Error("Tahap pengumuman belum diinisialisasi.");
    }

    const oldStatus = tahapPengumuman.status;

    // UPDATE tahap pengumuman
    const updated = await prisma.tahapPendaftaran.update({
      where: { id: tahapPengumuman.id },
      data: {
        status,
        catatanAdmin: catatan
      }
    });

    // LOG
    await prisma.tahapLog.create({
      data: {
        tahapPendaftaranId: tahapPengumuman.id,
        adminId,
        statusSebelumnya: oldStatus,
        statusSesudahnya: status,
        catatanAdmin: catatan
      }
    });

    // Ambil userId
    const finalRec = await prisma.pendaftaranFinal.findUnique({
      where: { id: pendaftaranFinalId }
    });

    if (!finalRec) throw new Error("Data final tidak ditemukan.");

    // KIRIM NOTIFIKASI KE USER
    await notificationService.create(
      finalRec.userId,
      status === "LOLOS" ? "SELAMAT! Anda Lolos" : "Mohon Maaf Anda Belum Lolos",
      status === "LOLOS"
        ? `Selamat! Anda dinyatakan LOLOS sebagai murid baru. Catatan: ${catatan}`
        : `Mohon maaf, Anda belum lolos. Catatan: ${catatan}`
    );

    return updated;
  }
}
