// src/modules/admin/tahap/tahapList.route.ts
import { Router } from "express";
import { TahapListController } from "./tahapList.controller";
import { authMiddleware } from "../../../middleware/auth";

const router = Router();
const controller = new TahapListController();

/**
 * GET /admin/tahap/list/:tahapName
 * optional query: status=MENUNGGU|LOLOS|TIDAK_LOLOS
 * optional limit, skip
 */
router.get("/:tahapName", authMiddleware(["admin"]), (req, res) =>
  controller.list(req, res)
);

export default router;
