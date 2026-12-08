import { pool } from "../db/pool";
import argon2 from "argon2";

async function main() {
  const [email, password] = process.argv.slice(2);

  if (!email || !password) {
    console.error(
      "Brug: npx tsx src/scripts/setPassword.ts <email> <password>",
    );
    process.exit(1);
  }

  // Laver en argon2id-hash. Salt gemmes automatisk inde i hashen.
  const passwordHash = await argon2.hash(password);

  // Parametriseret SQL ($1, $2): værdierne sendes adskilt fra SQL'en (beskytter mod SQL injection)
  const result = await pool.query(
    `UPDATE users
     SET password_hash = $1, status = 'active'
     WHERE email = $2`,
    [passwordHash, email],
  );

  if (result.rowCount === 0) {
    console.error(`Ingen bruger med email ${email}`);
  } else {
    console.log(`Password sat for ${email}`);
  }

  // Lukker forbindelsen, så scriptet stopper
  await pool.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
