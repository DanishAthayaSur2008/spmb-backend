import { Response } from "express";
import { VerifikasiService } from "./verifikasi.service";
import { AuthRequest } from "../../../middleware/auth";

const verifikasiService = new VerifikasiService();

export class VerifikasiController {
  async setujui(req: AuthRequest, res: Response) {
    try {
      const adminId = req.user.id; 
      const pendaftaranFinalId = Number(req.params.id);

      const result = await verifikasiService.setujui(pendaftaranFinalId, adminId);

      return res.status(200).json({
        message: "Pendaftaran berhasil disetujui",
        data: result
      });

    } catch (err: any) {
      return res.status(400).json({ error: err.message });
    }
  }

  async tolak(req: AuthRequest, res: Response) {
    try {
      const adminId = req.user.id;
      const pendaftaranFinalId = Number(req.params.id);
      const { catatan } = req.body;

      const result = await verifikasiService.tolak(pendaftaranFinalId, adminId, catatan);

      return res.status(200).json({
        message: "Pendaftaran berhasil ditolak",
        data: result
      });

    } catch (err: any) {
      return res.status(400).json({ error: err.message });
    }
  }
}
