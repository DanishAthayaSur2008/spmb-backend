import { Response } from "express";
import { AuthRequest } from "../../../middleware/auth";
import prisma from "../../../prisma/client";

export class TahapUserController {
  async getTahap(req: AuthRequest, res: Response) {
    try {
      const userId = req.user.id;

      // cari pendaftaran final
      const final = await prisma.pendaftaranFinal.findUnique({
        where: { userId },
        include: {
          tahap: true
        }
      });

      if (!final) {
        return res.status(404).json({ error: "Belum ada data pendaftaran final." });
      }

      const mapName = (snake: string) => {
        const m = {
          seleksi_berkas: "seleksiBerkas",
          tes_akademik: "tesAkademik",
          wawancara: "wawancara",
          tes_psikotest: "tesPsikotest",
          home_visit: "homeVisit",
          pengumuman: "pengumuman",
        };
        return m[snake as keyof typeof m];
      };

      const result: any = {};

      for (const t of final.tahap) {
        const key = mapName(t.tahapName);

        if (!key) continue;

        result[key] = {
          status: t.status
        };

        if (t.catatanAdmin && t.catatanAdmin.trim() !== "") {
          result[key].catatanAdmin = t.catatanAdmin;
        }
      }

      return res.json(result);

    } catch (err: any) {
      return res.status(400).json({ error: err.message });
    }
  }
}
