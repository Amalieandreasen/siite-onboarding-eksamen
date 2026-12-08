import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import { findPlanForUser } from "../services/planService";
import { findUserById } from "../services/userService";

export const plansRouter = Router();

// GET /api/plans/me
plansRouter.get("/me", requireAuth, async (req, res) => {
  const user = await findUserById(req.session.userId!);
  if (!user) {
    res.status(401).json({ error: "Ikke logget ind" });
    return;
  }

  const plan = await findPlanForUser(user.id, user.language);
  if (!plan) {
    res.status(404).json({ error: "Du har ingen plan endnu" });
    return;
  }
  res.json(plan);
});
