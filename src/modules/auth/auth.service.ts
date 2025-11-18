import prisma from "../../prisma/client";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export class AuthService {
  async registerUser(name: string, email: string, password: string) {
    // cek email sudah dipakai atau belum
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw new Error("Email sudah digunakan.");
    }

    // hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // simpan user baru
    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
      },
    });

    return user;
  }

  async loginUser(email: string, password: string) {
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new Error("Email tidak ditemukan.");
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);

    if (!isMatch) {
      throw new Error("Password salah.");
    }

    const token = jwt.sign(
      { id: user.id, role: "user" },
      process.env.JWT_SECRET as string,
      {
        expiresIn: "1d",
      }
    );

    return { token, user };
  }

  async loginAdmin(email: string, password: string) {
    const admin = await prisma.admin.findUnique({
      where: { email },
    });

    if (!admin) throw new Error("Email admin tidak ditemukan.");

    const isMatch = await bcrypt.compare(password, admin.passwordHash);
    if (!isMatch) throw new Error("Password admin salah.");

    const token = jwt.sign(
      { id: admin.id, role: "admin" },
      process.env.JWT_SECRET as string,
      {
        expiresIn: "1d",
      }
    );

    return { token, admin };
  }
}
