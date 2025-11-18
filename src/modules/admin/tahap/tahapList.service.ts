// src/modules/admin/tahap/tahapList.service.ts
import prisma from "../../../prisma/client";

export class TahapListService {
  /**
   * List peserta by tahapName and optional status filter
   * returns minimal fields for admin table:
   * { id: tahapId, pendaftaranFinalId, name, nisn, nomorUrut, status, submittedAt }
   */
  async listByTahap(tahapName: string, status?: string, limit = 50, skip = 0) {
    // Validate tahapName (sanity)
    const validTahap = [
      "seleksi_berkas",
      "tes_akademik",
      "wawancara",
      "tes_psikotest",
      "home_visit",
      "pengumuman",
    ];
    if (!validTahap.includes(tahapName)) {
      throw new Error("Nama tahap tidak valid.");
    }

    const where: any = { tahapName };
    if (status) where.status = status;

    const rows = await prisma.tahapPendaftaran.findMany({
      where,
      orderBy: { updatedAt: "desc" },
      take: limit,
      skip,
      include: {
        pendaftaranFinal: {
          include: {
            user: {
              select: { name: true },
            },
          },
        },
      },
    });

    return rows.map((r) => ({
      id: r.id,
      pendaftaranFinalId: r.pendaftaranFinalId,
      name: r.pendaftaranFinal?.user?.name ?? null,
      nisn: (r.pendaftaranFinal?.biodataJson as any)?.nisn ?? null,
      nomorUrut: r.pendaftaranFinal?.nomorUrut ?? null,
      status: r.status,
      submittedAt: r.pendaftaranFinal?.submittedAt ?? null,
    }));
  }
}
