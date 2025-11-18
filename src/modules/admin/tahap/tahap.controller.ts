import { Response } from "express";
import { TahapService } from "./tahap.service";
import { AuthRequest } from "../../../middleware/auth";

const tahapService = new TahapService();

export class TahapController {
  async update(req: AuthRequest, res: Response) {
    try {
      const adminId = req.user.id; // dari token admin

      const tahapId = Number(req.params.id);
      const { status, catatan } = req.body;

      if (!status) {
        return res.status(400).json({
          error: "Field 'status' wajib diisi."
        });
      }

      const updated = await tahapService.updateTahap(
        tahapId,
        adminId,
        status,
        catatan
      );

      return res.status(200).json({
        message: "Tahap berhasil diperbarui",
        data: updated
      });

    } catch (error: any) {
      return res.status(400).json({ error: error.message });
    }
  }
}
