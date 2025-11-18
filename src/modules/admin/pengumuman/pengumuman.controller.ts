import { Response } from "express";
import { PengumumanService } from "./pengumuman.service";
import { AuthRequest } from "../../../middleware/auth";

const service = new PengumumanService();

export class PengumumanController {
  async setPengumuman(req: AuthRequest, res: Response) {
    try {
      const adminId = req.user.id;
      const id = Number(req.params.id);
      const { status, catatan } = req.body;

      if (!status) {
        return res.status(400).json({ error: "Status wajib diisi." });
      }
      if (!catatan) {
        return res.status(400).json({ error: "Catatan wajib diisi." });
      }

      const result = await service.setPengumuman(id, adminId, status, catatan);

      return res.json({
        message: "Pengumuman akhir berhasil ditetapkan.",
        data: result
      });

    } catch (err: any) {
      return res.status(400).json({ error: err.message });
    }
  }
}
