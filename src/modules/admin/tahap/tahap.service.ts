import prisma from "../../../prisma/client";

export class TahapService {
  async updateTahap(tahapId: number, adminId: number, status: string, catatan?: string) {
    // Ambil tahap lama
    const tahap = await prisma.tahapPendaftaran.findUnique({
      where: { id: tahapId }
    });

    if (!tahap) {
      throw new Error("Tahap pendaftaran tidak ditemukan.");
    }

    const statusSebelumnya = tahap.status;

    // Update tahap
    const updated = await prisma.tahapPendaftaran.update({
      where: { id: tahapId },
      data: {
        status,
        catatanAdmin: catatan ?? null,
      }
    });

    // Simpan log perubahan tahap
    await prisma.tahapLog.create({
      data: {
        tahapPendaftaranId: tahapId,
        adminId,
        statusSebelumnya,
        statusSesudahnya: status,
        catatanAdmin: catatan ?? null
      }
    });

    return updated;
  }
}
