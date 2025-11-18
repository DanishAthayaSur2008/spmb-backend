import { Request, Response } from "express";
import { DraftService } from "./draft.service";
import { AuthRequest } from "../../../middleware/auth";

const draftService = new DraftService();

export class DraftController {
  async getDraft(req: AuthRequest, res: Response) {
    try {
      const userId = req.user.id;

      const draft = await draftService.getDraft(userId);

      return res.status(200).json({
        message: "Draft ditemukan",
        draft,
      });
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }

  async autoSave(req: AuthRequest, res: Response) {
    try {
      const userId = req.user.id;
      const { section, data } = req.body;

      if (!section) {
        return res.status(400).json({ error: "Section wajib disertakan." });
      }

      const updatedDraft = await draftService.autoSave(userId, section, data);

      return res.status(200).json({
        message: "Draft berhasil disimpan",
        draft: updatedDraft,
      });
    } catch (error: any) {
      return res.status(400).json({ error: error.message });
    }
  }
}
