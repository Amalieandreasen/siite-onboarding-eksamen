import { readFileSync } from "node:fs";
import { z } from "zod";
import { pool } from "../db/pool";
import { contentBlocksSchema } from "../schemas/contentBlocks";

const moduleContentSchema = z.object({
  title: z.string().trim().min(1),
  language: z.string().regex(/^[a-z]{2}$/),
  blocks: contentBlocksSchema,
});

async function main() {
  const path = process.argv[2] ?? "data/webnotes.json";

  // zod tjekker hele filen, før noget skrives til databasen
  const content = moduleContentSchema.parse(
    JSON.parse(readFileSync(path, "utf-8")),
  );

  // Opdaterer kun et modul, der allerede findes (oprettet af importQuiz.ts)
  const result = await pool.query(
    `UPDATE module_translations
     SET content_blocks = $1
     WHERE title = $2 AND language = $3`,
    [JSON.stringify(content.blocks), content.title, content.language],
  );

  if (result.rowCount === 0) {
    console.error(
      `Fandt intet modul med titlen "${content.title}" på sproget ${content.language}. Kør importQuiz.ts først`,
    );
    process.exitCode = 1;
  } else {
    console.log(
      `${content.blocks.length} blokke lagt ind i "${content.title}"`,
    );
  }

  await pool.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
