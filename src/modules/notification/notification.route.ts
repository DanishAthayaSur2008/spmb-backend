import { Router } from "express";
import { NotificationController } from "./notification.controller";
import { authMiddleware } from "../../middleware/auth";

const router = Router();
const controller = new NotificationController();

router.get("/", authMiddleware(["user"]), (req, res) => controller.list(req, res));
router.patch("/:id/read", authMiddleware(["user"]), (req, res) => controller.markRead(req, res));
router.get("/unread-count", authMiddleware(["user"]), (req, res) => controller.unreadCount(req, res));

export default router;
