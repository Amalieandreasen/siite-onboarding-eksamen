import "dotenv/config";

// Samlet sted for miljøvariabler. Læs dem herfra i stedet for process.env rundt i koden.
function required(name: string): string {
  const value = process.env[name];
  if (!value)
    throw new Error(`Miljøvariablen ${name} mangler. Se server/.env.example`);
  return value;
}

const nodeEnv = process.env.NODE_ENV ?? "development";
const isProduction = nodeEnv === "production";

export const env = {
  nodeEnv,
  isProduction,
  port: Number(process.env.PORT ?? 3000),
  // Kræves først i produktion, så projektet kan startes lokalt uden at udfylde alt.
  sessionSecret: isProduction
    ? required("SESSION_SECRET")
    : (process.env.SESSION_SECRET ?? "dev-secret"),
  databaseUrl: isProduction
    ? required("DATABASE_URL")
    : (process.env.DATABASE_URL ?? ""),
  appUrl: isProduction
    ? required("APP_URL")
    : (process.env.APP_URL ?? "http://localhost:5173"),
  mailApiKey: process.env.MAIL_API_KEY ?? "",
  mailFrom: process.env.MAIL_FROM ?? "",
  mailInboxId: process.env.MAIL_INBOX_ID ?? "",
};
