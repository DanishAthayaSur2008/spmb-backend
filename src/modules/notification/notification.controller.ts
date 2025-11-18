import { Response } from "express";
import { AuthRequest } from "../../middleware/auth";
import { NotificationService } from "./notification.service";

const notificationService = new NotificationService();

export class NotificationController {
  async list(req: AuthRequest, res: Response) {
    try {
      const userId = req.user.id;
      const { limit = 50, skip = 0 } = req.query;
      const list = await notificationService.listForUser(userId, Number(limit), Number(skip));
      return res.json({ data: list });
    } catch (err: any) {
      return res.status(400).json({ error: err.message });
    }
  }

  async markRead(req: AuthRequest, res: Response) {
    try {
      const userId = req.user.id;
      const notificationId = Number(req.params.id);
      const updated = await notificationService.markAsRead(notificationId, userId);
      return res.json({ message: "Notification marked as read", data: updated });
    } catch (err: any) {
      return res.status(400).json({ error: err.message });
    }
  }

  async unreadCount(req: AuthRequest, res: Response) {
    try {
      const userId = req.user.id;
      const count = await notificationService.countUnread(userId);
      return res.json({ unread: count });
    } catch (err: any) {
      return res.status(400).json({ error: err.message });
    }
  }
}
