import { Router } from "express";
import { healthRouter } from "./health";
import { authRouter } from "./auth";
import { departmentsRouter } from "./departments";
import { usersRouter } from "./users";
import { modulesRouter } from "./modules";
import { templatesRouter } from "./templates";
import { plansRouter } from "./plans";
import { systemsRouter } from "./systems";
import { accessRouter } from "./access";
import { offboardingRouter } from "./offboarding";
import { videosRouter } from "./videos";

// Alle API-ruter samles her og monteres under /api i app.ts.
export const apiRouter = Router();

apiRouter.use("/health", healthRouter);
apiRouter.use("/auth", authRouter);
apiRouter.use("/departments", departmentsRouter);
apiRouter.use("/users", usersRouter);
apiRouter.use("/modules", modulesRouter);
apiRouter.use("/templates", templatesRouter);
apiRouter.use("/plans", plansRouter);
apiRouter.use("/systems", systemsRouter);
apiRouter.use("/access", accessRouter);
apiRouter.use("/offboarding", offboardingRouter);
apiRouter.use("/videos", videosRouter);
