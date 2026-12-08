// Lægger oversatte quizspørgsmål ind. Hvert spørgsmål kobles til det danske
// spørgsmål med samme tekst og arver modul, kategori og rigtigt svar derfra.
import { readFileSync } from "node:fs";
import { z } from "zod";
import { pool } from "../db/pool";
import { questionSchema } from "../schemas/question";

const LANGUAGE = "en";
const SOURCE_LANGUAGE = "da";

const fileSchema = z
  .array(
    z.object({
      matchDa: z.string().trim().min(1),
      text: z.string().trim().min(1),
      options: z.array(z.string().trim().min(1)).min(2).max(6),
      explanation: z.string().trim().min(1),
    }),
  )
  .min(1);

async function main() {
  const path = process.argv[2] ?? "data/questions.en.json";
  const items = fileSchema.parse(JSON.parse(readFileSync(path, "utf-8")));

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    // Fjerner en tidligere import, så scriptet kan køres igen
    await client.query("DELETE FROM questions WHERE language = $1", [LANGUAGE]);

    // Kobles på den danske tekst, fordi JSON-filen ikke kender spørgsmålenes id'er
    for (const item of items) {
      const source = await client.query<{
        module_id: number;
        category: string;
        correct_option: number;
        option_count: number;
      }>(
        `SELECT module_id, category, correct_option,
                jsonb_array_length(options) AS option_count
         FROM questions
         WHERE language = $1 AND text = $2`,
        [SOURCE_LANGUAGE, item.matchDa],
      );
      if (source.rowCount !== 1) {
        throw new Error(
          `Fandt ${source.rowCount} danske spørgsmål med teksten "${item.matchDa}"`,
        );
      }
      const da = source.rows[0];

      // Samme antal svarmuligheder, ellers peger correct_option forkert
      if (da.option_count !== item.options.length) {
        throw new Error(`Forkert antal svarmuligheder: "${item.text}"`);
      }

      const question = questionSchema.parse({
        moduleId: da.module_id,
        category: da.category,
        language: LANGUAGE,
        text: item.text,
        options: item.options,
        correctOption: da.correct_option,
        explanation: item.explanation,
      });

      await client.query(
        `INSERT INTO questions
           (module_id, category, language, text, options, correct_option, explanation)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [
          question.moduleId,
          question.category,
          question.language,
          question.text,
          JSON.stringify(question.options),
          question.correctOption,
          question.explanation,
        ],
      );
    }

    await client.query("COMMIT");
    console.log(`${items.length} spørgsmål på ${LANGUAGE} importeret`);
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
    await pool.end();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
