import { Router } from "express";
import { z } from "zod";
import { requireAdmin } from "../middleware/auth";
import { validate } from "../middleware/validate";
import {
  createTemplate,
  findTemplate,
  listTemplates,
  updateTemplate,
} from "../services/templateService";
import { findUserById } from "../services/userService";
import type { SaveTemplateResult } from "../types/template";
import type { Response } from "express";

export const templatesRouter = Router();

const idSchema = z.coerce.number().int().positive();

const templateSchema = z.object({
  name: z.string().trim().min(1).max(100),
  jobRole: z.enum(["appointment_setter", "salesperson"]),
  language: z
    .string()
    .regex(/^[a-z]{2}$/)
    .default("en"),
  moduleIds: z
    .array(z.int().positive())
    .min(1)
    .max(50)
    .refine((ids) => new Set(ids).size === ids.length, {
      message: "Et modul må kun stå en gang",
    }),
});

function sendSaveError(res: Response, result: SaveTemplateResult): boolean {
  if (result.ok) return false;
  if (result.reason === "not_found") {
    res.status(404).json({ error: "Skabelonen findes ikke" });
  } else {
    res
      .status(400)
      .json({ error: "Et af modulerne findes ikke eller er ikke fælles" });
  }
  return true;
}

async function adminLanguage(userId: number): Promise<string> {
  const user = await findUserById(userId);
  return user?.language ?? "en";
}

// GET /api/templates
templatesRouter.get("/", requireAdmin, async (_req, res) => {
  res.json(await listTemplates());
});

// GET /api/templates/:id
templatesRouter.get("/:id", requireAdmin, async (req, res) => {
  const parsed = idSchema.safeParse(req.params.id);
  const template = parsed.success
    ? await findTemplate(parsed.data, await adminLanguage(req.session.userId!))
    : null;

  if (!template) {
    res.status(404).json({ error: "Skabelonen findes ikke" });
    return;
  }
  res.json(template);
});

// POST /api/templates
templatesRouter.post(
  "/",
  requireAdmin,
  validate(templateSchema),
  async (req, res) => {
    const input = req.body as z.infer<typeof templateSchema>;
    const result = await createTemplate(input);
    if (sendSaveError(res, result) || !result.ok) return;

    const template = await findTemplate(
      result.id,
      await adminLanguage(req.session.userId!),
    );
    res.status(201).json(template);
  },
);

// PUT /api/templates/:id
templatesRouter.put(
  "/:id",
  requireAdmin,
  validate(templateSchema),
  async (req, res) => {
    const parsed = idSchema.safeParse(req.params.id);
    if (!parsed.success) {
      res.status(404).json({ error: "Skabelonen findes ikke" });
      return;
    }

    const input = req.body as z.infer<typeof templateSchema>;
    const result = await updateTemplate(parsed.data, input);
    if (sendSaveError(res, result) || !result.ok) return;

    const template = await findTemplate(
      result.id,
      await adminLanguage(req.session.userId!),
    );
    res.json(template);
  },
);
