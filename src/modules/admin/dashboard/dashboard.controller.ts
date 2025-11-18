import { Response } from "express";
import { DashboardAdminService } from "./dashboard.service";
import { AuthRequest } from "../../../middleware/auth";

const service = new DashboardAdminService();

export class DashboardAdminController {
  async summary(req: AuthRequest, res: Response) {
    try {
      const data = await service.summary();
      return res.json(data);
    } catch (err: any) {
      return res.status(400).json({ error: err.message });
    }
  }

  async statistikProvinsi(req: AuthRequest, res: Response) {
    try {
      const data = await service.statistikProvinsi();
      return res.json({ data });
    } catch (err: any) {
      return res.status(400).json({ error: err.message });
    }
  }

  async pendaftarTerbaru(req: AuthRequest, res: Response) {
    try {
      const limit = Number(req.query.limit || 10);
      const data = await service.pendaftarTerbaru(limit);
      return res.json({ data });
    } catch (err: any) {
      return res.status(400).json({ error: err.message });
    }
  }
}
