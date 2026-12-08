// CSRF-beskyttelse: kald, der ændrer noget, skal have headeren X-Requested-With.
// En browser sender ikke custom headers fra et andet site uden tilladelse (CORS),
// så et ondsindet site kan ikke sende en POST med brugerens cookie. Supplerer sameSite på cookien
import type { RequestHandler } from "express";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

export const requireCsrfHeader: RequestHandler = (req, res, next) => {
  if (
    SAFE_METHODS.has(req.method) ||
    req.get("X-Requested-With") === "XMLHttpRequest"
  ) {
    next();
    return;
  }
  res.status(403).json({ error: "Ugyldig forespørgsel" });
};
