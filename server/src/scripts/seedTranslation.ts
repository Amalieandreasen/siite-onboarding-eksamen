// Lægger en oversættelse af et modul ind fra en JSON-fil, fx data/modul1_grundlaget.en.json.
// Filen kender ikke modulets id, kun den danske titel (translationOf), så id'et findes ud fra titlen
import { readFileSync } from "node:fs";
import { z } from "zod";
import { pool } from "../db/pool";
import { contentBlocksSchema } from "../schemas/contentBlocks";

const translationSchema = z.object({
  translationOf: z.string().trim().min(1),
  title: z.string().trim().min(1),
  language: z.string().regex(/^[a-z]{2}$/),
  blocks: contentBlocksSchema,
});

async function main() {
  const path = process.argv[2];
  if (!path) {
    throw new Error("Angiv en fil, fx data/modul1_grundlaget.en.json");
  }

  // zod tjekker hele filen, før noget skrives til databasen
  const translation = translationSchema.parse(
    JSON.parse(readFileSync(path, "utf-8")),
  );

  const found = await pool.query<{ module_id: number }>(
    "SELECT module_id FROM module_translations WHERE title = $1",
    [translation.translationOf],
  );
  if (found.rowCount !== 1) {
    throw new Error(
      `Fandt ${found.rowCount} moduler med titlen "${translation.translationOf}"`,
    );
  }
  const moduleId = found.rows[0].module_id;
  // Findes oversættelsen allerede, opdateres den, så scriptet kan køres igen efter en rettelse
  await pool.query(
    `INSERT INTO module_translations (module_id, language, title, content_blocks)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (module_id, language)
     DO UPDATE SET title = EXCLUDED.title,
                   content_blocks = EXCLUDED.content_blocks`,
    [
      moduleId,
      translation.language,
      translation.title,
      JSON.stringify(translation.blocks),
    ],
  );

  console.log(
    `"${translation.title}" (${translation.language}) lagt ind i modul ${moduleId}`,
  );

  await pool.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
