import { Response } from "express";
import { PendaftarService } from "./pendaftar.service";
import { AuthRequest } from "../../../middleware/auth";

const service = new PendaftarService();

export class PendaftarController {
  async list(req: AuthRequest, res: Response) {
    try {
      const status = req.query.status as string | undefined;
      const limit = Number(req.query.limit ?? 50);
      const skip = Number(req.query.skip ?? 0);

      const data = await service.list(status, limit, skip);
      return res.json({ data });
    } catch (err: any) {
      return res.status(400).json({ error: err.message });
    }
  }

  async detail(req: AuthRequest, res: Response) {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ error: "ID tidak valid." });

    const data = await service.getDetail(id);

    return res.json({
      message: "Detail pendaftar berhasil diambil.",
      data
    });
  } catch (err: any) {
    return res.status(400).json({ error: err.message });
  }
}


  async setujui(req: AuthRequest, res: Response) {
    try {
      const adminId = req.user.id;
      const id = Number(req.params.id);
      if (Number.isNaN(id)) return res.status(400).json({ error: "ID tidak valid." });

      const updated = await service.setujui(id, adminId);
      return res.json({ message: "Pendaftaran disetujui.", data: updated });
    } catch (err: any) {
      return res.status(400).json({ error: err.message });
    }
  }

  async tolak(req: AuthRequest, res: Response) {
    try {
      const adminId = req.user.id;
      const id = Number(req.params.id);
      const { catatan } = req.body;

      if (Number.isNaN(id)) return res.status(400).json({ error: "ID tidak valid." });
      if (!catatan || (typeof catatan === "string" && catatan.trim() === "")) {
        return res.status(400).json({ error: "Catatan wajib diisi saat menolak." });
      }

      const updated = await service.tolak(id, adminId, String(catatan));
      return res.json({ message: "Pendaftaran ditolak.", data: updated });
    } catch (err: any) {
      return res.status(400).json({ error: err.message });
    }
  }
}
