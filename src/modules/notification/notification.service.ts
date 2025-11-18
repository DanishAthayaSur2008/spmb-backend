import prisma from "../../prisma/client";

export class NotificationService {
  async create(userId: number, title: string, message: string) {
    return prisma.notification.create({
      data: { userId, title, message }
    });
  }

  async listForUser(userId: number, limit = 50, skip = 0) {
    return prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: limit,
      skip
    });
  }

  async markAsRead(notificationId: number, userId: number) {
    // safety: pastikan notification milik user
    const notif = await prisma.notification.findUnique({ where: { id: notificationId } });
    if (!notif || notif.userId !== userId) throw new Error("Notification not found or access denied");
    return prisma.notification.update({
      where: { id: notificationId },
      data: { isRead: true }
    });
  }

  async countUnread(userId: number) {
    return prisma.notification.count({
      where: { userId, isRead: false }
    });
  }
}
