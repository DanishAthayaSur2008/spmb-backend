import prisma from "../../../prisma/client";
import { Prisma } from "@prisma/client";  // ⬅ wajib

export class FinalService {
  async submitFinal(userId: number) {
    const existingFinal = await prisma.pendaftaranFinal.findUnique({
      where: { userId },
    });

    if (existingFinal) {
      throw new Error("Pendaftaran final sudah pernah disubmit.");
    }

    const draft = await prisma.draftPendaftaran.findUnique({
      where: { userId },
    });

    if (!draft) {
      throw new Error("Draft tidak ditemukan. Isi form terlebih dahulu.");
    }

    const tahunAjaran = new Date().getFullYear();

    const lastFinal = await prisma.pendaftaranFinal.findFirst({
      where: { tahunAjaran },
      orderBy: { nomorUrut: "desc" },
    });

    const nomorUrut = lastFinal ? lastFinal.nomorUrut + 1 : 1;

    const final = await prisma.pendaftaranFinal.create({
      data: {
        userId,
        tahunAjaran,
        nomorUrut,
        status: "DITUNDA",
        submittedAt: new Date(),

        biodataJson: draft.biodataJson ?? Prisma.DbNull,
        orangTuaJson: draft.orangTuaJson ?? Prisma.DbNull,
        alamatJson: draft.alamatJson ?? Prisma.DbNull,
        pendidikanJson: draft.pendidikanJson ?? Prisma.DbNull,
        jurusanJson: draft.jurusanJson ?? Prisma.DbNull,
        pernyataanJson: draft.pernyataanJson ?? Prisma.DbNull,
      },
    });

    return {
      final,
      nomorPendaftaran: `${tahunAjaran}-${String(nomorUrut).padStart(4, "0")}`,
    };
  }
}
