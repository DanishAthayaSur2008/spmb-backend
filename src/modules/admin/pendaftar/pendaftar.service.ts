import prisma from "../../../prisma/client";
import { NotificationService } from "../../notification/notification.service";

const notificationService = new NotificationService();

export class PendaftarService {
  /**
   * list pendaftar by status (DITUNDA | DITERIMA | DITOLAK) or all if status is not provided
   * returns minimal fields for admin table: id, name, nisn, nomorUrut, status, submittedAt
   */
  async list(status?: string, limit = 50, skip = 0) {
    const where: any = {};
    if (status) {
      where.status = status;
    }

    const finals = await prisma.pendaftaranFinal.findMany({
      where,
      orderBy: { submittedAt: "desc" },
      take: limit,
      skip,
      include: {
        user: {
          select: { name: true }
        }
      }
    });

    // map to required table fields (extract nisn from biodataJson.nisn)
    return finals.map(f => ({
      id: f.id,
      name: f.user?.name ?? null,
      nisn: (f.biodataJson as any)?.nisn ?? null,
      nomorUrut: f.nomorUrut,
      status: f.status,
      submittedAt: f.submittedAt
    }));
  }

  /**
   * get full detail of a pendaftaranFinal by id
   * includes user, biodataJson, orangTuaJson, alamatJson, pendidikanJson, jurusanJson, pernyataanJson,
   * dokumenUploads, catatanVerifikasi
   */
  async getDetail(pendaftaranFinalId: number) {
  const finalData = await prisma.pendaftaranFinal.findUnique({
    where: { id: pendaftaranFinalId },
    include: {
      user: {
        select: { id: true, name: true, email: true }
      },
      dokumenUploads: {
        include: {
          definisi: true
        }
      },
      catatanVerifikasi: {
        orderBy: { createdAt: "desc" }
      }
    }
  });

  if (!finalData) throw new Error("Data pendaftaran tidak ditemukan.");

  // rapikan dokumen
  const dokumen = finalData.dokumenUploads.map((doc) => ({
    id: doc.id,
    kode: doc.definisi.kode,
    nama: doc.definisi.nama,
    filePath: doc.filePath
  }));

  return {
    id: finalData.id,
    nomorUrut: finalData.nomorUrut,
    tahunAjaran: finalData.tahunAjaran,
    status: finalData.status,
    submittedAt: finalData.submittedAt,

    user: finalData.user,

    biodata: finalData.biodataJson,
    orangTua: finalData.orangTuaJson,
    alamat: finalData.alamatJson,
    pendidikan: finalData.pendidikanJson,
    jurusan: finalData.jurusanJson,
    pernyataan: finalData.pernyataanJson,

    dokumen,

    riwayatVerifikasi: finalData.catatanVerifikasi.map((item) => ({
      tindakan: item.tindakan,
      catatan: item.catatan,
      tanggal: item.createdAt
    }))
  };
}


  /**
   * Approve final pendaftaran (set status DITERIMA), save catatanVerifikasi (tindakan TERIMA),
   * and create notification.
   */
  async setujui(pendaftaranFinalId: number, adminId: number) {
    const finalData = await prisma.pendaftaranFinal.findUnique({ where: { id: pendaftaranFinalId } });
    if (!finalData) throw new Error("Data pendaftaran tidak ditemukan.");

    const updated = await prisma.pendaftaranFinal.update({
      where: { id: pendaftaranFinalId },
      data: { status: "DITERIMA" }
    });

    await prisma.catatanVerifikasi.create({
      data: {
        adminId,
        pendaftaranFinalId,
        tindakan: "TERIMA",
        catatan: null
      }
    });

    // send notification to user
    await notificationService.create(
      finalData.userId,
      "Pendaftaran Diterima",
      "Selamat — pendaftaran Anda berhasil diverifikasi dan diterima."
    );

    return updated;
  }

  /**
   * Reject final pendaftaran (set status DITOLAK), require catatan, save catatanVerifikasi and notify
   */
  async tolak(pendaftaranFinalId: number, adminId: number, catatan: string) {
    if (!catatan || catatan.trim() === "") throw new Error("Catatan wajib diisi saat menolak.");

    const finalData = await prisma.pendaftaranFinal.findUnique({ where: { id: pendaftaranFinalId } });
    if (!finalData) throw new Error("Data pendaftaran tidak ditemukan.");

    const updated = await prisma.pendaftaranFinal.update({
      where: { id: pendaftaranFinalId },
      data: { status: "DITOLAK" }
    });

    await prisma.catatanVerifikasi.create({
      data: {
        adminId,
        pendaftaranFinalId,
        tindakan: "TOLAK",
        catatan
      }
    });

    // send notification to user with the rejection note
    await notificationService.create(
      finalData.userId,
      "Pendaftaran Ditolak - Perlu Perbaikan",
      `Pendaftaran Anda ditolak. Catatan dari admin: ${catatan}`
    );

    return updated;
  }
}
