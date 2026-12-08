import rateLimit from "express-rate-limit";

// højest 5 mislykkede loginforsøg pr. IP pr. 15 minutter (brute force-beskyttelse)
export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "for mange loginforsøg. Prøv igen om 15 minutter." },
});

// højest 5 anmodninger om nyt password pr. IP pr. 15 minutter, så ingen kan spamme andres indbakke
export const forgotPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "For mange forsøg. Prøv igen om 15 minutter." },
});

// højest 300 API-kald pr. IP pr. minut. Generøst, fordi et kontor deler én IP,
// og videoer sender mange kald, når man spoler
export const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "For mange forespørgsler. Prøv igen om lidt." },
});
