import type { RequestHandler } from "express";

// Bruges på routes, der kræver login. 401 = ikke logget ind
export const requireAuth: RequestHandler = (req, res, next) => {
  if (!req.session.userId) {
    res.status(401).json({ error: "Ikke logget ind" });
    return;
  }
  next();
};

// Bruges på admin-routes. Rollen kommer fra sessionen, som sættes ved login.
// 403 = logget ind, men uden adgang
export const requireAdmin: RequestHandler = (req, res, next) => {
  if (!req.session.userId) {
    res.status(401).json({ error: "Ikke logget ind" });
    return;
  }
  if (req.session.role !== "admin") {
    res.status(403).json({ error: "Ingen adgang" });
    return;
  }
  next();
};
