import { Router, type Request, type Response } from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/auth";
import { validate } from "../middleware/validate";
import { findModule, listModules } from "../services/moduleService";
import { drawQuestions, gradeQuiz } from "../services/quizService";
import { findUserById } from "../services/userService";
import type { ModuleView } from "../types/module";
import { countSteps, saveCurrentStep } from "../services/progressService";

export const modulesRouter = Router();
const idSchema = z.coerce.number().int().positive();

const submitQuizSchema = z.object({
  answers: z
    .array(
      z.object({
        questionId: z.int().positive(),
        selectedOption: z.int().min(0).max(5),
      }),
    )
    .min(1)
    .max(10),
});

const progressSchema = z.object({
  step: z.int().min(0).max(10),
});

async function loadModuleForUser(
  req: Request,
  res: Response,
): Promise<ModuleView | null> {
  const user = await findUserById(req.session.userId!);
  if (!user) {
    res.status(401).json({ error: "Ikke logget ind" });
    return null;
  }

  const parsed = idSchema.safeParse(req.params.id);
  const module = parsed.success
    ? await findModule(parsed.data, user.language)
    : null;
  if (!module) {
    res.status(404).json({ error: "Modulet findes ikke" });
    return null;
  }

  if (
    module.departmentId !== null &&
    req.session.role !== "admin" &&
    module.departmentId !== req.session.departmentId
  ) {
    res.status(403).json({ error: "Ingen adgang" });
    return null;
  }
  return module;
}

// GET /api/modules
modulesRouter.get("/", requireAuth, async (req, res) => {
  const user = await findUserById(req.session.userId!);
  if (!user) {
    res.status(401).json({ error: "Ikke logget ind" });
    return;
  }

  const departmentFilter =
    req.session.role === "admin" ? null : req.session.departmentId!;
  res.json(await listModules(user.id, departmentFilter, user.language));
});

// GET /api/modules/:id
modulesRouter.get("/:id", requireAuth, async (req, res) => {
  const module = await loadModuleForUser(req, res);
  if (module) res.json(module);
});

// GET /api/modules/:id/quiz
modulesRouter.get("/:id/quiz", requireAuth, async (req, res) => {
  const module = await loadModuleForUser(req, res);
  if (!module) return;

  const questions = await drawQuestions(module.id, module.language);
  if (questions.length === 0) {
    res.status(404).json({ error: "Modulet har ingen quiz" });
    return;
  }

  req.session.quiz = {
    moduleId: module.id,
    questionIds: questions.map((q) => q.id),
  };
  res.json({ moduleId: module.id, language: module.language, questions });
});

// POST /api/modules/:id/quiz
modulesRouter.post(
  "/:id/quiz",
  requireAuth,
  validate(submitQuizSchema),
  async (req, res) => {
    const module = await loadModuleForUser(req, res);
    if (!module) return;

    const { answers } = req.body as z.infer<typeof submitQuizSchema>;
    const quiz = req.session.quiz;

    const drawn = new Set(quiz?.questionIds ?? []);
    const answered = new Set(answers.map((a) => a.questionId));
    const matches =
      quiz?.moduleId === module.id &&
      answers.length === drawn.size &&
      answered.size === drawn.size &&
      [...answered].every((id) => drawn.has(id));

    if (!matches) {
      res.status(400).json({ error: "Quizzen er udløbet. Start den igen" });
      return;
    }

    const result = await gradeQuiz(req.session.userId!, module.id, answers);
    delete req.session.quiz;
    res.json(result);
  },
);

modulesRouter.put(
  "/:id/progress",
  requireAuth,
  validate(progressSchema),
  async (req, res) => {
    const module = await loadModuleForUser(req, res);
    if (!module) return;

    const { step } = req.body as z.infer<typeof progressSchema>;
    if (step >= countSteps(module)) {
      res.status(400).json({ error: "Trinnet findes ikke i modulet" });
      return;
    }

    await saveCurrentStep(req.session.userId!, module.id, step);
    res.status(204).end();
  },
);
