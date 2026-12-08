// ETL-import af Siites quiz fra Word-dokumentet til tabellen questions.

import mammoth from "mammoth";
import type { PoolClient } from "pg";
import { pool } from "../db/pool";
import { parseQuiz } from "../etl/parseQuiz";
import { questionSchema } from "../schemas/question";

const MODULE_TITLE = "Web Notes og Web Requests";
const MODULE_CATEGORY = "sales";
const MODULE_MINUTES = 30;
const LANGUAGE = "da";

async function main() {
  const path = process.argv[2] ?? "data/quiz.docx";

  // Extract: henter teksten ud af word dokumentet
  const { value: rawText } = await mammoth.extractRawText({ path });

  // transform: laver tekstem om til spørgsmål
  const parsed = parseQuiz(rawText);
  console.log(`Fandt ${parsed.length} spørgsmål i ${path}`);

  // load: alt sker i en transaktion, så en fejl ikk efterlader en halv import
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const moduleId = await findOrCreateModule(client);

    // zod tjekker hvert spørgsmål, fx at det rigtige svar findes blandt mulighedern
    const questions = parsed.map((q) =>
      questionSchema.parse({
        moduleId,
        category: q.category,
        language: LANGUAGE,
        text: q.text,
        options: q.options,
        correctOption: q.correctOption,
        explanation: q.explanation,
      }),
    );

    // Fjerner modulets danske spørgsmål, så importen kan køres igen uden dubletter
    await client.query(
      "DELETE FROM questions WHERE module_id = $1 AND language = $2",
      [moduleId, LANGUAGE],
    );

    for (const q of questions) {
      await client.query(
        `INSERT INTO questions
           (module_id, category, language, text, options, correct_option, explanation)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [
          q.moduleId,
          q.category,
          q.language,
          q.text,
          // pg laver JavaScript-arrays om til PostgreSQL-arrays, så JSONB skal sendes som tekst
          JSON.stringify(q.options),
          q.correctOption,
          q.explanation,
        ],
      );
    }

    await client.query("COMMIT");
    console.log(
      `${questions.length} spørgsmål importeret til modul ${moduleId}`,
    );
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
    await pool.end();
  }
}

// Finder modulet ud fra den danske titel, eller opretter det som fælles modul
async function findOrCreateModule(client: PoolClient): Promise<number> {
  const existing = await client.query<{ module_id: number }>(
    "SELECT module_id FROM module_translations WHERE title = $1 AND language = $2",
    [MODULE_TITLE, LANGUAGE],
  );
  if (existing.rows[0]) return existing.rows[0].module_id;

  const created = await client.query<{ id: number }>(
    "INSERT INTO modules (category, estimated_minutes) VALUES ($1, $2) RETURNING id",
    [MODULE_CATEGORY, MODULE_MINUTES],
  );
  const moduleId = created.rows[0].id;

  await client.query(
    "INSERT INTO module_translations (module_id, language, title) VALUES ($1, $2, $3)",
    [moduleId, LANGUAGE, MODULE_TITLE],
  );
  return moduleId;
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
