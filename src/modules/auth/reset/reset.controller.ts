// src/modules/auth/reset/reset.controller.ts
import { Request, Response } from "express";
import { ResetService } from "./reset.service";
 // if Node <18, install node-fetch. If Node >=18 you can remove this import and use global fetch

const resetService = new ResetService();

export class ResetController {
  // POST /api/auth/forgot
  async forgot(req: Request, res: Response) {
    try {
      const { email } = req.body;
      if (!email) return res.status(400).json({ message: "Email wajib diisi" });

      const { token, userId, userEmail } = await resetService.createResetTokenForEmail(email);

      // Make reset link — using backend HTML page (pilihan C)
      const resetLink = `${process.env.APP_URL}/api/auth/reset/reset-password?token=${token}&id=${userId}`;

      // Send via Mailtrap API using template (like kode awalmu).
      // NOTE: Use global fetch (Node 18+) or node-fetch import if Node<18.
      const response = await fetch("https://send.api.mailtrap.io/api/send", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${process.env.MAILTRAP_API_TOKEN}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: { email: process.env.SMTP_FROM, name: process.env.APP_NAME ?? "SPMB" },
          to: [{ email: userEmail }],
          template_uuid: process.env.MAILTRAP_TEMPLATE_UUID,
          template_variables: {
            user_email: userEmail,
            reset_link: resetLink,
            app_name: process.env.APP_NAME ?? "SPMB"
          },
        }),
      });

      if (!response.ok) {
        const errText = await response.text();
        console.error("Mailtrap API Error:", errText);
        return res.status(500).json({ message: "Gagal mengirim email reset password" });
      }

      return res.json({ message: "Email reset password telah dikirim" });
    } catch (err: any) {
      console.error("forgot error:", err);
      return res.status(500).json({ message: err.message || "Terjadi kesalahan" });
    }
  }

  // GET /api/auth/reset/reset-password  -> serve HTML form (backend)
  renderResetForm(req: Request, res: Response) {
    const token = String(req.query.token || "");
    const id = String(req.query.id || "");

    if (!token || !id) {
      return res.status(400).send("<h3>Token tidak ditemukan atau tidak valid.</h3>");
    }

    // simple HTML (keamanan: we don't reflect user input except hidden values)
    res.send(`
      <html>
        <head><title>Reset Password</title></head>
        <body style="font-family:Arial,Helvetica,sans-serif;padding:30px;background:#f5f5f5">
          <div style="max-width:420px;margin:auto;background:#fff;padding:22px;border-radius:10px;box-shadow:0 2px 8px rgba(0,0,0,0.08)">
            <h2>Reset Password</h2>
            <form action="/api/auth/reset" method="POST">
              <input type="hidden" name="id" value="${id}" />
              <input type="hidden" name="token" value="${token}" />
              <label>Masukkan password baru (min 8 karakter)</label>
              <input name="password" type="password" required style="width:100%;padding:10px;margin-top:8px" />
              <button type="submit" style="margin-top:12px;padding:10px;background:#007bff;color:#fff;border:none;border-radius:6px;cursor:pointer">Reset Password</button>
            </form>
          </div>
        </body>
      </html>
    `);
  }

  // POST /api/auth/reset
  async reset(req: Request, res: Response) {
    try {
      // supports both JSON body (API) and form submit
      const id = Number(req.body.id);
      const token = String(req.body.token || "");
      const password = String(req.body.password || "");

      if (!id || !token || !password) {
        return res.status(400).json({ message: "Data tidak lengkap" });
      }

      await resetService.resetPassword(id, token, password);

      // redirect to frontend login with success flag if FRONTEND_URL present
      const frontend = process.env.FRONTEND_URL;
      if (frontend) {
        return res.redirect(`${frontend}/login?reset=success`);
      }

      return res.json({ message: "Password berhasil direset" });
    } catch (err: any) {
      console.error("reset error:", err);
      // If request came from form submission, send simple HTML error
      if (req.headers["content-type"] && (req.headers["content-type"] as string).includes("application/x-www-form-urlencoded")) {
        return res.status(400).send(`<h3>Error: ${err.message}</h3>`);
      }
      return res.status(400).json({ message: err.message || "Terjadi kesalahan" });
    }
  }
}
