// src/modules/auth/reset/reset.service.ts
import prisma from "../../../prisma/client";
import crypto from "crypto";
import bcrypt from "bcryptjs";

export class ResetService {
  // generate token (return plain token for email, store hashed version)
  generateToken() {
    const token = crypto.randomBytes(32).toString("hex");
    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");
    return { token, hashedToken };
  }

  async createResetTokenForEmail(email: string) {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) throw new Error("Email tidak terdaftar");

    const { token, hashedToken } = this.generateToken();
    const expire = new Date(Date.now() + 60 * 60 * 1000); // 1 jam

    await prisma.user.update({
      where: { id: user.id },
      data: {
        resetToken: hashedToken,
        resetTokenExpires: expire,
      },
    });

    return { token, userId: user.id, userEmail: user.email };
  }

  // validate token for a given user id
  async validateResetToken(userId: number, token: string) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user || !user.resetToken) return false;

    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");
    if (user.resetToken !== hashedToken) return false;
    if (!user.resetTokenExpires || user.resetTokenExpires < new Date()) return false;

    return true;
  }

  async resetPassword(userId: number, token: string, newPassword: string) {
    const ok = await this.validateResetToken(userId, token);
    if (!ok) throw new Error("Token tidak valid atau sudah kadaluarsa");

    // password policy basic (edit sesuai kebutuhan)
    if (typeof newPassword !== "string" || newPassword.length < 8) {
      throw new Error("Password minimal 8 karakter");
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);

    await prisma.user.update({
      where: { id: userId },
      data: {
        passwordHash,
        resetToken: null,
        resetTokenExpires: null,
      },
    });

    return true;
  }
}
