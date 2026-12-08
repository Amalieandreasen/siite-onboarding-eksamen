import { Router } from "express";
import type { Request, Response } from "express";
import { z } from "zod";
import { requireAdmin, requireAuth } from "../middleware/auth";
import { validate } from "../middleware/validate";
import { findDepartment } from "../services/departmentService";
import {
  createUserWithPlan,
  findUserById,
  findUserListItem,
  listUsers,
  listColleagues,
} from "../services/userService";
import {
  addPlanItems,
  findPlanForUser,
  removePlanItem,
  reorderPlanItems,
} from "../services/planService";
import { sendInvitation } from "./auth";
import type { PlanEditResult } from "../types/plan";
import type { UserListItem } from "../types/user";

export const usersRouter = Router();

// Medarbejdere skal have en planskabelon. Admins får ingen plan
const createUserSchema = z
  .object({
    name: z.string().trim().min(1).max(100),
    email: z.email().max(254),
    role: z.enum(["employee", "admin"]).default("employee"),
    departmentId: z.int().positive(),
    language: z
      .string()
      .regex(/^[a-z]{2}$/)
      .optional(),
    templateId: z.int().positive().optional(),
  })
  .refine((data) => data.role === "admin" || data.templateId !== undefined, {
    message: "En medarbejder skal have en planskabelon",
    path: ["templateId"],
  });

// id fra URL'en er tekst. coerce laver det om til et tal
const idSchema = z.coerce.number().int().positive();

// max begrænser, hvor meget der kan sendes i et kald
const reorderSchema = z.object({
  planItemIds: z
    .array(z.int().positive())
    .min(1)
    .max(100)
    .refine((ids) => new Set(ids).size === ids.length, {
      message: "Et modul må kun stå en gang",
    }),
});

const addPlanItemSchema = z.object({
  moduleIds: z
    .array(z.int().positive())
    .min(1)
    .max(50)
    .refine((ids) => new Set(ids).size === ids.length, {
      message: "Et modul må kun stå en gang",
    }),
});

// Fælles opslag til plan-routes. Sender 404 og returnerer null, hvis medarbejderen ikke findes
async function loadEmployee(
  req: Request,
  res: Response,
): Promise<UserListItem | null> {
  const parsed = idSchema.safeParse(req.params.id);
  const user = parsed.success ? await findUserListItem(parsed.data) : null;

  if (!user) {
    res.status(404).json({ error: "Medarbejderen findes ikke" });
    return null;
  }

  return user;
}

// Oversætter fejl fra planService til statuskode og besked
const PLAN_EDIT_ERRORS: Record<
  Exclude<PlanEditResult, { ok: true }>["reason"],
  [number, string]
> = {
  not_found: [404, "Planen eller modulet findes ikke"],
  already_in_plan: [409, "Modulet er allerede i planen"],
  invalid_order: [400, "Rækkefølgen passer ikke til planens moduler"],
};

// Sender den opdaterede plan tilbage, så frontenden ikke skal hente den igen.
// Planen vises på adminens sprog
async function sendPlanEditResult(
  req: Request,
  res: Response,
  userId: number,
  result: PlanEditResult,
): Promise<void> {
  if (!result.ok) {
    const [status, error] = PLAN_EDIT_ERRORS[result.reason];
    res.status(status).json({ error });
    return;
  }
  const admin = await findUserById(req.session.userId!);
  res.json(await findPlanForUser(userId, admin?.language ?? "en"));
}

// GET /api/users
// alle brugere på tværs af afdelinger, da admins arbejder på tværs
usersRouter.get("/", requireAdmin, async (_req, res) => {
  const users = await listUsers();
  res.json(users);
});

// GET /api/users/colleagues
// aktive kolleger (kun id og navn), til modtagende kollega i My tasks
usersRouter.get("/colleagues", requireAuth, async (_req, res) => {
  res.json(await listColleagues());
});

// GET api/users/:id
// hent en medarbejder
usersRouter.get("/:id", requireAdmin, async (req, res) => {
  const parsed = idSchema.safeParse(req.params.id);
  const user = parsed.success ? await findUserListItem(parsed.data) : null;

  if (!user) {
    res.status(404).json({ error: "medarbejderen findes ikke" });
    return;
  }
  res.json(user);
});

// POST /api/users
// opretter en bruger og sender invitation. Kun medarbejdere får en plan
usersRouter.post(
  "/",
  requireAdmin,
  validate(createUserSchema),
  async (req, res) => {
    const { templateId, ...input } = req.body as z.infer<
      typeof createUserSchema
    >;

    const department = await findDepartment(input.departmentId);
    if (!department) {
      res.status(400).json({ error: "Ukendt afdeling" });
      return;
    }

    const result = await createUserWithPlan(
      {
        ...input,
        language: input.language ?? department.defaultLanguage,
      },
      input.role === "admin" ? undefined : templateId,
    );
    if (!result.ok) {
      if (result.reason === "email_taken") {
        res
          .status(409)
          .json({ error: "Der findes allerede en bruger med den mail" });
      } else {
        res.status(400).json({ error: "Skabelonen findes ikke" });
      }
      return;
    }
    const user = result.user;

    // invitationen sendes først, når medarbejder og plan er gemt
    // Fejler mailen, er brugeren stadig oprettet, og admin kan sende invitationen igen
    let invitationSent = true;
    try {
      await sendInvitation(user.id, user.email, user.name);
    } catch (err) {
      invitationSent = false;
      console.error("Invitation kunne ikke sendes:", (err as Error).message);
    }
    res.status(201).json({ ...user, invitationSent });
  },
);

// GET /api/users/:id/plan
// en medarbejders plan med fremgang
usersRouter.get("/:id/plan", requireAdmin, async (req, res) => {
  const parsed = idSchema.safeParse(req.params.id);
  if (!parsed.success) {
    res.status(404).json({ error: "Medarbejderen findes ikke" });
    return;
  }

  const admin = await findUserById(req.session.userId!);
  const plan = await findPlanForUser(parsed.data, admin?.language ?? "en");
  if (!plan) {
    res.status(404).json({ error: "Medarbejderen har ingen plan" });
    return;
  }
  res.json(plan);
});

// POST /api/users/:id/plan/items
// tilføjer et eller flere moduler sidst i planen
usersRouter.post(
  "/:id/plan/items",
  requireAdmin,
  validate(addPlanItemSchema),
  async (req, res) => {
    const user = await loadEmployee(req, res);
    if (!user) return;

    const { moduleIds } = req.body as z.infer<typeof addPlanItemSchema>;
    const result = await addPlanItems(user.id, moduleIds, user.departmentId);
    await sendPlanEditResult(req, res, user.id, result);
  },
);

// DELETE /api/users/:id/plan/items/:itemId
// fjerner et modul fra planen. Resultater bevares
usersRouter.delete(
  "/:id/plan/items/:itemId",
  requireAdmin,
  async (req, res) => {
    const user = await loadEmployee(req, res);
    if (!user) return;

    const itemId = idSchema.safeParse(req.params.itemId);
    if (!itemId.success) {
      res.status(404).json({ error: "Planen eller modulet findes ikke" });
      return;
    }
    const result = await removePlanItem(user.id, itemId.data);
    await sendPlanEditResult(req, res, user.id, result);
  },
);

// PUT /api/users/:id/plan/order
// gemmer en ny rækkefølge af planens moduler
usersRouter.put(
  "/:id/plan/order",
  requireAdmin,
  validate(reorderSchema),
  async (req, res) => {
    const user = await loadEmployee(req, res);
    if (!user) return;

    const { planItemIds } = req.body as z.infer<typeof reorderSchema>;
    const result = await reorderPlanItems(user.id, planItemIds);
    await sendPlanEditResult(req, res, user.id, result);
  },
);

// POST /api/users/:id/resend-invitation
// sender et nyt invitationslink. kun til inviterede brugere.
usersRouter.post("/:id/resend-invitation", requireAdmin, async (req, res) => {
  const parsed = idSchema.safeParse(req.params.id);
  const user = parsed.success ? await findUserListItem(parsed.data) : null;

  if (!user) {
    res.status(404).json({ error: "Medarbejderen findes ikke" });
    return;
  }

  if (user.status !== "invited") {
    res
      .status(409)
      .json({ error: "Medarbejderen har allerede aktiviteret sin konto" });
    return;
  }

  try {
    await sendInvitation(user.id, user.email, user.name);
  } catch (err) {
    console.error("Invitation kunne ikke sendes:", (err as Error).message);
    res.status(502).json({ error: "Invitationen kunne ikke sendes" });
    return;
  }
  res.status(204).end();
});
