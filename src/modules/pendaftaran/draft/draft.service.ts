import prisma from "../../../prisma/client";

export class DraftService {
  async getDraft(userId: number) {
    const draft = await prisma.draftPendaftaran.findUnique({
      where: { userId },
    });
    return draft;
  }

  async autoSave(userId: number, section: string, data: any) {
    // cek apakah draft sudah ada
    let draft = await prisma.draftPendaftaran.findUnique({
      where: { userId },
    });

    // jika belum ada → buat draft baru
    if (!draft) {
      draft = await prisma.draftPendaftaran.create({
        data: { userId },
      });
    }

    // mapping section ke kolom JSON
    const jsonFieldMap: { [key: string]: string } = {
      biodata: "biodataJson",
      orang_tua: "orangTuaJson",
      alamat: "alamatJson",
      pendidikan: "pendidikanJson",
      jurusan: "jurusanJson",
      dokumen_progress: "dokumenProgressJson",
      pernyataan: "pernyataanJson",
    };

    const jsonField = jsonFieldMap[section];

    if (!jsonField) {
      throw new Error("Section tidak valid.");
    }

    // update hanya field JSON section tersebut
    const updatedDraft = await prisma.draftPendaftaran.update({
      where: { userId },
      data: {
        [jsonField]: data, // langsung overwrite JSON section
      },
    });

    return updatedDraft;
  }
}
