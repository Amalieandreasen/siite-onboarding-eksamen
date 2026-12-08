import crypto from "node:crypto";
import { pool } from "../db/pool";

type TokenPurpose = "invitation" | "reset";

// hvor længe et link er gyldigt. Nulstilling er kortere, fordi linket giver adgang til en eksisterende konto
const EXPIRES_IN_HOURS: Record<TokenPurpose, number> = {
  invitation: 24 * 7,
  reset: 1,
};

// hash af token
function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

// laver et enganglink-token til en bruger. kun hashen gemmes i databasen
// selve token returneres og sendes i mailen
export async function createPasswordToken(
  userId: number,
  purpose: TokenPurpose,
): Promise<string> {
  const token = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date(
    Date.now() + EXPIRES_IN_HOURS[purpose] * 60 * 60 * 1000,
  );

  //   gør tidligere ubrugte token af samme type ugyldige, så kun nyeste link virker
  await pool.query(
    `UPDATE password_tokens SET used_at = now()
        WHERE user_id = $1 AND PURPOSE = $2 AND used_at IS NULL`,
    [userId, purpose],
  );

  await pool.query(
    `INSERT INTO password_tokens (user_id, token_hash, purpose, expires_at)
    VALUES ($1, $2, $3, $4)`,
    [userId, hashToken(token), purpose, expiresAt],
  );

  return token;
}

// bruger et token. returnerer brugerens id, hvis tokenet er gyldigt, ellers null.
// en samlet UPDATE, så det samme link ikke kan bruges to gange
export async function consumePasswordToken(
  token: string,
  purpose: TokenPurpose,
): Promise<number | null> {
  const result = await pool.query<{ user_id: number }>(
    `UPDATE password_tokens SET used_at = now()
    WHERE token_hash = $1 AND purpose = $2
    AND used_at IS NULL AND expires_at > now()
    RETURNING user_id`,
    [hashToken(token), purpose],
  );
  return result.rows[0]?.user_id ?? null;
}

// slår et token op uden at bruge det. returnerer brugerens id hvis token er gyldigt
export async function findValidPasswordToken(
  token: string,
  purpose: TokenPurpose,
): Promise<number | null> {
  const result = await pool.query<{ user_id: number }>(
    `SELECT user_id FROM password_tokens
    WHERE token_hash = $1 AND purpose = $2 AND used_at IS NULL AND expires_at > now()`,
    [hashToken(token), purpose],
  );
  return result.rows[0]?.user_id ?? null;
}
