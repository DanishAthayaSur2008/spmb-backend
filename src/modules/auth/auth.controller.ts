import { Request, Response } from "express";
import { AuthService } from "./auth.service";

const authService = new AuthService();

export class AuthController {
  async registerUser(req: Request, res: Response) {
    try {
      const { name, email, password } = req.body;

      const user = await authService.registerUser(name, email, password);

      return res.status(201).json({
        message: "Registrasi berhasil",
        user,
      });
    } catch (error: any) {
      return res.status(400).json({ error: error.message });
    }
  }

  async loginUser(req: Request, res: Response) {
    try {
      const { email, password } = req.body;

      const result = await authService.loginUser(email, password);

      return res.status(200).json({
        message: "Login berhasil",
        token: result.token,
        user: result.user,
      });
    } catch (error: any) {
      return res.status(400).json({ error: error.message });
    }
  }

  async loginAdmin(req: Request, res: Response) {
    try {
      const { email, password } = req.body;

      const result = await authService.loginAdmin(email, password);

      return res.status(200).json({
        message: "Login admin berhasil",
        token: result.token,
        admin: result.admin,
      });
    } catch (error: any) {
      return res.status(400).json({ error: error.message });
    }
  }
}
