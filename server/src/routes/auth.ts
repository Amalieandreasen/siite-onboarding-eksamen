import { Router } from "express";
import { z } from "zod";
import { env } from "../config/env";
import { invitationMail, resetPasswordMail } from "../mail/templates";
import { requireAuth } from "../middleware/auth";
import { forgotPasswordLimiter, loginLimiter } from "../middleware/rateLimit";
import { validate } from "../middleware/validate";
import { sendMail } from "../services/mailService";
import {
  consumePasswordToken,
  createPasswordToken,
  findValidPasswordToken,
} from "../services/tokenService";
import {
  activateUser,
  deleteUserSessions,
  findUserByEmail,
  findUserById,
  setPassword,
  toPublicUser,
  verifyLogin,
} from "../services/userService";

export const authRouter = Router();

const LOGIN_FAILED = "Forkert email eller password";
const INVALID_LINK = "Linket er ugyldigt eller udløbet";

const loginSchema = z.object({
  email: z.email().max(254),
  password: z.string().min(1).max(128),
});

const newPasswordSchema = z.string().min(15).max(128);
const tokenSchema = z.string().regex(/^[a-f0-9]{64}$/);

const forgotPasswordSchema = z.object({ email: z.email().max(254) });
const setPasswordSchema = z.object({
  token: tokenSchema,
  password: newPasswordSchema,
});

authRouter.post(
  "/login",
  loginLimiter,
  validate(loginSchema),
  async (req, res) => {
    const { email, password } = req.body as z.infer<typeof loginSchema>;

    const user = await verifyLogin(email, password);
    if (!user) {
      res.status(401).json({ error: LOGIN_FAILED });
      return;
    }

    // Nyt session-id ved login (beskytter mod session fixation)
    await new Promise<void>((resolve, reject) =>
      req.session.regenerate((err) => (err ? reject(err) : resolve())),
    );
    req.session.userId = user.id;
    req.session.role = user.role;
    req.session.departmentId = user.department_id;

    res.json(toPublicUser(user));
  },
);

authRouter.post("/logout", (req, res, next) => {
  // sletter sessionen i databasen og fjerner cookien
  req.session.destroy((err) => {
    if (err) return next(err);
    res.clearCookie("connect.sid");
    res.status(204).end();
  });
});

authRouter.get("/me", requireAuth, async (req, res) => {
  const user = await findUserById(req.session.userId!);

  // Hvis brugeren er blevet offboardet, mens de var logget ind
  if (!user || user.status !== "active") {
    req.session.destroy(() => {});
    res.status(401).json({ error: "Ikke logget ind" });
    return;
  }

  res.json(toPublicUser(user));
});

// laver et reset-token og sender mailen
async function sendResetMail(userId: number, email: string): Promise<void> {
  const token = await createPasswordToken(userId, "reset");
  await sendMail(
    resetPasswordMail(email, `${env.appUrl}/reset-password?token=${token}`),
  );
}

authRouter.post(
  "/forgot-password",
  forgotPasswordLimiter,
  validate(forgotPasswordSchema),
  async (req, res) => {
    const { email } = req.body as z.infer<typeof forgotPasswordSchema>;

    const user = await findUserByEmail(email);
    if (user && user.status === "active") {
      sendResetMail(user.id, user.email).catch((err) =>
        console.error("Mail om glemt password kunne ikke sendes:", err.message),
      );
    }

    res.status(204).end();
  },
);

authRouter.post(
  "/reset-password",
  validate(setPasswordSchema),
  async (req, res) => {
    const { token, password } = req.body as z.infer<typeof setPasswordSchema>;

    const userId = await consumePasswordToken(token, "reset");
    const user = userId ? await findUserById(userId) : null;
    if (!user || user.status !== "active") {
      res.status(400).json({ error: INVALID_LINK });
      return;
    }

    await setPassword(user.id, password);
    await deleteUserSessions(user.id);
    res.status(204).end();
  },
);

//
authRouter.post(
  "/accept-invitation",
  validate(setPasswordSchema),
  async (req, res) => {
    const { token, password } = req.body as z.infer<typeof setPasswordSchema>;
    const userId = await consumePasswordToken(token, "invitation");
    const activated = userId ? await activateUser(userId, password) : false;

    if (!activated) {
      res.status(400).json({ error: INVALID_LINK });
      return;
    }
    res.status(204).end();
  },
);

// GET /api/auth/invitation?token=...
// henter navn og email til interviationssiden
authRouter.get("/invitation", async (req, res) => {
  const parsed = tokenSchema.safeParse(req.query.token);
  const userId = parsed.success
    ? await findValidPasswordToken(parsed.data, "invitation")
    : null;
  const user = userId ? await findUserById(userId) : null;

  if (!user || user.status !== "invited") {
    res.status(400).json({ error: INVALID_LINK });
    return;
  }
  res.json({ name: user.name, email: user.email });
});

// bruges når en admin opretter en medarbejder
export async function sendInvitation(
  userId: number,
  email: string,
  name: string,
) {
  const token = await createPasswordToken(userId, "invitation");
  await sendMail(
    invitationMail(email, name, `${env.appUrl}/set-password?token=${token}`),
  );
}
