import type { ErrorRequestHandler, RequestHandler } from "express";
import { env } from "../config/env";

export const notFound: RequestHandler = (_req, res) => {
  res.status(404).json({ error: "Not found" });
};

// Fanger fejl fra alle ruter. I produktion sendes ingen stack trace til klienten.
export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  console.error(err);
  const status = typeof err.status === "number" ? err.status : 500;
  res.status(status).json({
    // Ved 500 sendes en generel besked, så interne detaljer ikke lækker
    error: status === 500 ? "Internal server error" : err.message,
    ...(env.isProduction ? {} : { stack: err.stack }),
  });
};
