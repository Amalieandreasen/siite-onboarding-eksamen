import type { RequestHandler } from "express";
import type { ZodType } from "zod";

// validate(schema) returnerer en middleware, der tjekker req.body med zod.
// req.body erstattes med zods resultat, så trim, default osv. er anvendt i routen
export const validate =
  (schema: ZodType): RequestHandler =>
  (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      res.status(400).json({ error: "Ugyldigt input" });
      return;
    }
    req.body = result.data;
    next();
  };
