import prisma from "../../../prisma/client";

export class DashboardAdminService {
  async summary() {
    const total = await prisma.pendaftaranFinal.count();

    const ditunda = await prisma.pendaftaranFinal.count({
      where: { status: "DITUNDA" }
    });

    const diterima = await prisma.pendaftaranFinal.count({
      where: { status: "DITERIMA" }
    });

    const ditolak = await prisma.pendaftaranFinal.count({
      where: { status: "DITOLAK" }
    });

    return {
      total,
      ditunda,
      diterima,
      ditolak
    };
  }

  async statistikProvinsi() {
    // ambil semua final pendaftaran
    const finals = await prisma.pendaftaranFinal.findMany({
      select: { alamatJson: true }
    });

    const map = new Map<string, number>();

    for (const f of finals) {
      if (!f.alamatJson) continue;

      const provinsi = (f.alamatJson as any)?.provinsi;

      if (!provinsi) continue;

      map.set(provinsi, (map.get(provinsi) || 0) + 1);
    }

    return Array.from(map, ([provinsi, jumlah]) => ({
      provinsi,
      jumlah
    }));
  }

  async pendaftarTerbaru(limit = 10) {
    return prisma.pendaftaranFinal.findMany({
      take: limit,
      orderBy: { createdAt: "desc" },
      include: {
        user: {
          select: {
            name: true,
            email: true
          }
        }
      }
    });
  }
}
