import { Router } from "express";
import { z } from "zod";
import { requireAdmin, requireAuth } from "../middleware/auth";
import { validate } from "../middleware/validate";
import {
  createTemplateItem,
  listTemplateItems,
  updateTemplateItem,
  createCase,
  listCases,
  getCase,
  updateTask,
  closeCase,
  listMyTasks,
} from "../services/offboardingService";
import { offboardingCategories } from "../types/offboarding";

export const offboardingRouter = Router();

const idSchema = z.coerce.number().int().positive();

const textSchema = z.string().trim().min(1).max(100);
const optionsSchema = z.array(textSchema).max(10);

// Sprog, som offboarding-opgaver kan oversættes til. Engelsk er grundsproget
const translationLanguages = ["da"] as const;

const translationSchema = z.object({
  text: textSchema,
  options: optionsSchema,
});

const templateItemSchema = z
  .object({
    category: z.enum(offboardingCategories),
    text: textSchema,
    options: optionsSchema,
    // partialRecord: det er ikke et krav, at alle sprog er oversat
    translations: z.partialRecord(
      z.enum(translationLanguages),
      translationSchema,
    ),
  })
  // De oversatte valg skal have samme antal og rækkefølge som de engelske,
  // fordi valget gemmes på engelsk og vises på andre sprog ud fra placeringen
  .refine(
    (item) =>
      Object.values(item.translations).every(
        (t) => t?.options.length === item.options.length,
      ),
    {
      message: "Translated options must match the English options",
      path: ["translations"],
    },
  );

const createCaseSchema = z.object({
  userId: z.number().int().positive(),
  reason: z.enum(["leaving", "role_change"]),
  startDate: z.iso.date(),
});

const updateTaskSchema = z.object({
  assignedToId: z.number().int().positive().nullable(),
  choice: z.string().trim().min(1).max(100).nullable(),
  receivingColleagueId: z.number().int().positive().nullable(),
  status: z.enum(["not_started", "in_progress", "done"]),
});

// GET /api/offboarding/template
offboardingRouter.get("/template", requireAdmin, async (_req, res) => {
  res.json(await listTemplateItems());
});

// POST /api/offboarding/template
offboardingRouter.post(
  "/template",
  requireAdmin,
  validate(templateItemSchema),
  async (req, res) => {
    const input = req.body as z.infer<typeof templateItemSchema>;
    res.status(201).json(await createTemplateItem(input));
  },
);

// PUT /api/offboarding/template/:id
offboardingRouter.put(
  "/template/:id",
  requireAdmin,
  validate(templateItemSchema),
  async (req, res) => {
    const parsed = idSchema.safeParse(req.params.id);
    if (!parsed.success) {
      res.status(404).json({ error: "Opgaven findes ikke" });
      return;
    }
    const input = req.body as z.infer<typeof templateItemSchema>;

    const result = await updateTemplateItem(parsed.data, input);
    if (!result) {
      res.status(404).json({ error: "Opgaven findes ikke" });
      return;
    }
    res.json(result);
  },
);

// GET /api/offboarding/cases
offboardingRouter.get("/cases", requireAdmin, async (_req, res) => {
  res.json(await listCases());
});

// POST /api/offboarding/cases
offboardingRouter.post(
  "/cases",
  requireAdmin,
  validate(createCaseSchema),
  async (req, res) => {
    const adminId = req.session.userId!;
    const input = req.body as z.infer<typeof createCaseSchema>;
    const result = await createCase(adminId, input);

    if (result.ok) {
      res.status(201).json({ id: result.id });
      return;
    } else if (result.reason === "unknown_employee") {
      res.status(400).json({ error: "Medarbejderen findes ikke" });
      return;
    } else {
      res
        .status(409)
        .json({ error: "Medarbejderen har allerede en åben offboarding" });
      return;
    }
  },
);

// GET api/offboarding/cases/:id
offboardingRouter.get("/cases/:id", requireAdmin, async (req, res) => {
  const parsed = idSchema.safeParse(req.params.id);
  if (!parsed.success) {
    res.status(404).json({ error: "Sagen findes ikke" });
    return;
  }

  const result = await getCase(parsed.data);
  if (!result) {
    res.status(404).json({ error: "Sagen findes ikke" });
    return;
  }
  res.json(result);
});

// PUT /api/offboarding/tasks/:id
offboardingRouter.put(
  "/tasks/:id",
  requireAuth,
  validate(updateTaskSchema),
  async (req, res) => {
    const parsed = idSchema.safeParse(req.params.id);
    if (!parsed.success) {
      res.status(404).json({ error: "Opgaven findes ikke" });
      return;
    }
    const input = req.body as z.infer<typeof updateTaskSchema>;
    const user = {
      id: req.session.userId!,
      role: req.session.role!,
    };
    const result = await updateTask(parsed.data, user, input);

    if (result.ok) {
      res.json({ ok: true });
      return;
    }

    switch (result.reason) {
      case "not_found":
        res.status(404).json({ error: "Opgaven findes ikke" });
        break;
      case "closed":
        res.status(409).json({ error: "Sagen er lukket" });
        break;
      case "forbidden":
        res.status(403).json({ error: "Ingen adgang" });
        break;
      case "invalid_choice":
        res.status(400).json({ error: "Ugyldigt valg" });
        break;
      case "invalid_person":
        res.status(400).json({ error: "Ugyldig person" });
        break;
    }
  },
);

// GET /api/offboarding/tasks/me
offboardingRouter.get("/tasks/me", requireAuth, async (req, res) => {
  res.json(await listMyTasks(req.session.userId!));
});

// POST /api/offboarding/cases/:id/close
offboardingRouter.post("/cases/:id/close", requireAdmin, async (req, res) => {
  const parsed = idSchema.safeParse(req.params.id);
  if (!parsed.success) {
    res.status(404).json({ error: "Sagen findes ikke" });
    return;
  }

  const result = await closeCase(parsed.data, {
    id: req.session.userId!,
  });

  if (result === "not_found") {
    res.status(404).json({ error: "Sagen findes ikke" });
  } else if (result === "closed") {
    res.status(409).json({ error: "Sagen er allerede lukket" });
  } else {
    res.json({ ok: true });
  }
});
