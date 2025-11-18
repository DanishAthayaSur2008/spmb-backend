import { Response } from "express";
import { FinalService } from "./final.service";
import { AuthRequest } from "../../../middleware/auth";

const finalService = new FinalService();

export class FinalController {
  async submitFinal(req: AuthRequest, res: Response) {
    try {
      const userId = req.user.id;

      const result = await finalService.submitFinal(userId);

      return res.status(201).json({
        message: "Pendaftaran final berhasil disubmit",
        final: result.final,
        nomorPendaftaran: result.nomorPendaftaran
      });
    } catch (error: any) {
      return res.status(400).json({ error: error.message });
    }
  }
}
