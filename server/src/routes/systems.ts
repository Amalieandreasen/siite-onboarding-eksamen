import { Router, type Response } from "express";
import { z } from "zod";
import { requireAdmin } from "../middleware/auth";
import { validate } from "../middleware/validate";
import {
  createSystem,
  listSystems,
  updateSystem,
} from "../services/systemService";
import type { SaveSystemResult } from "../types/system";

export const systemsRouter = Router();

const idSchema = z.coerce.number().int().positive();

const systemSchema = z.object({
  name: z.string().trim().min(1).max(100),
  category: z.string().trim().min(1).max(100),
});

function sendSaveResult(
  res: Response,
  result: SaveSystemResult,
  successStatus: 200 | 201,
): void {
  if (result.ok) {
    res.status(successStatus).json(result.system);
  } else if (result.reason === "not_found") {
    res.status(404).json({ error: "Systemet findes ikke" });
  } else {
    res
      .status(409)
      .json({ error: "Der findes allerede et system med det navn" });
  }
}

// GET /api/systems
systemsRouter.get("/", requireAdmin, async (_req, res) => {
  res.json(await listSystems());
});

// POST /api/systems
systemsRouter.post(
  "/",
  requireAdmin,
  validate(systemSchema),
  async (req, res) => {
    const input = req.body as z.infer<typeof systemSchema>;
    sendSaveResult(res, await createSystem(input), 201);
  },
);

// PUT /api/systems/:id
systemsRouter.put(
  "/:id",
  requireAdmin,
  validate(systemSchema),
  async (req, res) => {
    const parsed = idSchema.safeParse(req.params.id);
    if (!parsed.success) {
      res.status(404).json({ error: "Systemet findes ikke" });
      return;
    }
    const input = req.body as z.infer<typeof systemSchema>;
    sendSaveResult(res, await updateSystem(parsed.data, input), 200);
  },
);
