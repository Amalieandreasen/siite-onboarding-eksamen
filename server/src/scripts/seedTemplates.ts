// Opretter de to standardskabeloner med Web Notes-modulet.
// Kan køres flere gange: findes en skabelon eller et item allerede, springes det over.
import type { PoolClient } from "pg";
import { pool } from "../db/pool";

const MODULE_TITLE = "Web Notes og Web Requests";
const MODULE_LANGUAGE = "da";

const TEMPLATES = [
  { name: "Outbounder – standard", jobRole: "appointment_setter" },
  { name: "Salesperson – standard", jobRole: "salesperson" },
] as const;

async function main() {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const moduleId = await findModule(client);

    for (const t of TEMPLATES) {
      const templateId = await findOrCreateTemplate(client, t.name, t.jobRole);

      // ON CONFLICT: modulet står allerede i skabelonen
      await client.query(
        `INSERT INTO template_items (template_id, module_id, position)
         VALUES ($1, $2, 0)
         ON CONFLICT DO NOTHING`,
        [templateId, moduleId],
      );

      console.log(`Skabelon "${t.name}" (id ${templateId}) klar`);
    }

    await client.query("COMMIT");
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
    await pool.end();
  }
}

async function findModule(client: PoolClient): Promise<number> {
  const result = await client.query<{ module_id: number }>(
    "SELECT module_id FROM module_translations WHERE title = $1 AND language = $2",
    [MODULE_TITLE, MODULE_LANGUAGE],
  );
  if (!result.rows[0]) {
    throw new Error(
      `Fandt ikke modulet "${MODULE_TITLE}". Kør importQuiz.ts først`,
    );
  }
  return result.rows[0].module_id;
}

async function findOrCreateTemplate(
  client: PoolClient,
  name: string,
  jobRole: string,
): Promise<number> {
  const existing = await client.query<{ id: number }>(
    "SELECT id FROM templates WHERE name = $1",
    [name],
  );
  if (existing.rows[0]) return existing.rows[0].id;

  const created = await client.query<{ id: number }>(
    `INSERT INTO templates (name, job_role, language)
     VALUES ($1, $2, 'en')
     RETURNING id`,
    [name, jobRole],
  );
  return created.rows[0].id;
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
