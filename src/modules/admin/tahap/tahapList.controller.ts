// src/modules/admin/tahap/tahapList.controller.ts
import { Response } from "express";
import { TahapListService } from "./tahapList.service";
import { AuthRequest } from "../../../middleware/auth";

const service = new TahapListService();

export class TahapListController {
  async list(req: AuthRequest, res: Response) {
    try {
      const tahapName = String(req.params.tahapName);
      const status = req.query.status as string | undefined;
      const limit = Number(req.query.limit ?? 50);
      const skip = Number(req.query.skip ?? 0);

      const data = await service.listByTahap(tahapName, status, limit, skip);
      return res.json({ data });
    } catch (err: any) {
      return res.status(400).json({ error: err.message });
    }
  }
}
