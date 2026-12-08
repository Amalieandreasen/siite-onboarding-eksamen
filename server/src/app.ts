import path from "node:path";
import express from "express";
import helmet from "helmet";
import session from "express-session";
import connectPgSimple from "connect-pg-simple";
import { env } from "./config/env";
import { pool } from "./db/pool";
import { errorHandler, notFound } from "./middleware/errorHandler";
import { apiRouter } from "./routes";
import { requireCsrfHeader } from "./middleware/csrf";
import { apiLimiter } from "./middleware/rateLimit";

// kobler express-session sammen med PostgreSQL, så session gemmes i databasen i stedet for i serverens hukommelse. Overlever genstart på Render.
const pgSession = connectPgSimple(session);

// Appen oprettes her uden at lytte på en port, så testene kan bruge den direkte med supertest.
export function createApp() {
  const app = express();

  // Render ligger bag en proxy, så uden denne sendes secure-cookies ikke
  app.set("trust proxy", 1);

  // sætter sikkerheds-headers på alle svar, fx Content Security policy
  app.use(helmet());

  // læser json i request body og afviser bodies over 1 mb
  app.use(express.json({ limit: "1mb" }));

  // login-sessioner. brugeren får en cookie med et session-id, og selve sessionen ligger i tabellen sessions
  app.use(
    session({
      // hvor sessioner gemmes: tabellen sessions via forbindelsen i pool
      store: new pgSession({ pool, tableName: "sessions" }),
      // hemmelig nøgle, der signerer cookien, så den ikke kan forfalskes
      secret: env.sessionSecret,
      // gem kun session igen, hvis den er ændret
      resave: false,
      // opret først en session, når der gemmes noget i den
      saveUninitialized: false,
      cookie: {
        // js i browseren kan ikke læse cookien (beskytter mod XSS)
        httpOnly: true,
        // cookien sendes kun over HTTPS i produktion. lokalt køres HTTP
        secure: env.isProduction,
        // cookien sendes ikke med forespørgsler fra andre sites (beskytter mod CSRF)
        sameSite: "lax",
        // hvor længe brugeren forbliver logget ind uden at logge ind igen
        maxAge: 1000 * 60 * 60 * 8, // 8 timer
      },
    }),
  );

  // alle api-routes ligger under /api
  app.use("/api", apiLimiter, requireCsrfHeader, apiRouter);
  // ukendte api-routes får 404 i stedet for React-appen
  app.use("/api", notFound);

  // I produktion serverer Express den byggede React-app, så frontend og API ligger på samme domæne.
  if (env.isProduction) {
    const clientDist = path.resolve(__dirname, "../../client/dist");
    app.use(express.static(clientDist));
    // Alle andre ruter får index.html, så React Router kan tage over (fx ved reload på /plans).
    app.get("/{*splat}", (_req, res) =>
      res.sendFile(path.join(clientDist, "index.html")),
    );
  }

  // svarer med 404 hvis ingen route matchede
  app.use(notFound);
  // fanger fejl og sender generel fejlbesked
  app.use(errorHandler);

  return app;
}
