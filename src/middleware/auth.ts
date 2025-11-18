import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export interface AuthRequest extends Request {
  user?: any;
}

export const authMiddleware = (roles: ("user" | "admin")[] = []) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({ error: "Tidak ada token." });
    }

    const token = authHeader.split(" ")[1];

    try {
      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET as string
      ) as { id: number; role: string };

      // cek role
      if (roles.length > 0 && !roles.includes(decoded.role as any)) {
        return res.status(403).json({ error: "Akses ditolak." });
      }

      req.user = decoded;
      next();
    } catch (error) {
      return res.status(401).json({ error: "Token tidak valid." });
    }
  };
};
