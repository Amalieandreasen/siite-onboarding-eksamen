import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import {
  listAccessItems,
  setAccess,
  reportMissing,
} from "../services/accessService";
import { z } from "zod";
import { validate } from "../middleware/validate";

export const accessRouter = Router();

const accessSchema = z.object({
  hasAccess: z.boolean(),
});

const idSchema = z.coerce.number().int().positive();

// GET /me
accessRouter.get("/me", requireAuth, async (req, res) => {
  const userId = req.session.userId!;

  const accessList = await listAccessItems(userId);
  res.json(accessList);
});

// PUT /me/:systemId
accessRouter.put(
  "/me/:systemId",
  requireAuth,
  validate(accessSchema),
  async (req, res) => {
    const userId = req.session.userId!;
    const parsed = idSchema.safeParse(req.params.systemId);
    if (!parsed.success) {
      res.status(404).json({ error: "Systemet findes ikke" });
      return;
    }
    const input = req.body as z.infer<typeof accessSchema>;

    const result = await setAccess(userId, parsed.data, input.hasAccess);
    if (!result) {
      res.status(404).json({ error: "Systemet findes ikke" });
      return;
    }
    res.json(result);
  },
);

// POST /me/:systemId/report
accessRouter.post("/me/:systemId/report", requireAuth, async (req, res) => {
  const userId = req.session.userId!;
  const parsed = idSchema.safeParse(req.params.systemId);
  if (!parsed.success) {
    res.status(404).json({ error: "Systemet findes ikke" });
    return;
  }
  const result = await reportMissing(userId, parsed.data);
  if (!result) {
    res.status(404).json({ error: "Systemet findes ikke" });
    return;
  }
  res.json(result);
});
