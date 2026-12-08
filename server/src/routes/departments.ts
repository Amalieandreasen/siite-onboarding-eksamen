import { Router, type Response } from "express";
import { z } from "zod";
import { requireAdmin, requireAuth } from "../middleware/auth";
import { validate } from "../middleware/validate";
import {
  createDepartment,
  listDepartments,
  updateDepartment,
  type SaveDepartmentResult,
} from "../services/departmentService";

export const departmentsRouter = Router();

const idSchema = z.coerce.number().int().positive();

const departmentSchema = z.object({
  name: z.string().trim().min(1).max(100),
  country: z.string().trim().min(1).max(100),
  defaultLanguage: z.string().regex(/^[a-z]{2}$/),
});

function sendSaveResult(
  res: Response,
  result: SaveDepartmentResult,
  successStatus: 200 | 201,
): void {
  if (result.ok) {
    res.status(successStatus).json(result.department);
  } else if (result.reason === "not_found") {
    res.status(404).json({ error: "Afdelingen findes ikke" });
  } else {
    res
      .status(409)
      .json({ error: "Der findes allerede en afdeling med det navn" });
  }
}

departmentsRouter.get("/", requireAuth, async (_req, res) => {
  res.json(await listDepartments());
});

// POST /api/departments
departmentsRouter.post(
  "/",
  requireAdmin,
  validate(departmentSchema),
  async (req, res) => {
    const input = req.body as z.infer<typeof departmentSchema>;
    sendSaveResult(res, await createDepartment(input), 201);
  },
);

// PUT /api/departments/:id
departmentsRouter.put(
  "/:id",
  requireAdmin,
  validate(departmentSchema),
  async (req, res) => {
    const parsed = idSchema.safeParse(req.params.id);
    if (!parsed.success) {
      res.status(404).json({ error: "Afdelingen findes ikke" });
      return;
    }
    const input = req.body as z.infer<typeof departmentSchema>;
    sendSaveResult(res, await updateDepartment(parsed.data, input), 200);
  },
);
