import type { PoolClient } from "pg";
import { pool } from "../db/pool";
import type {
  SaveTemplateResult,
  TemplateDetails,
  TemplateInput,
  TemplateItem,
  TemplateListItem,
} from "../types/template";

const FALLBACK_LANGUAGE = "en";

// Fælles SELECT til listen og én skabelon.
// Antal moduler og "used by" tælles, så de altid passer.
const TEMPLATE_SELECT = `
SELECT t.id, t.name, t.job_role AS "jobRole", t.language,
    t.department_id AS "departmentId", t.updated_at AS "updatedAt",
    (SELECT count(*)::int FROM template_items ti WHERE ti.template_id = t.id) AS "moduleCount",
    (SELECT count(*)::int FROM plans p WHERE p.template_id = t.id) AS "usedBy"
FROM TEMPLATES t`;

// alle skabeloner (fælles indhold, som alle admins må se og redigere)
export async function listTemplates(): Promise<TemplateListItem[]> {
  const result = await pool.query<TemplateListItem>(
    `${TEMPLATE_SELECT} ORDER BY t.name`,
  );
  return result.rows;
}

// én skabelon med dens moduler i rækkefølge. Titlen vises på adminens sprog
export async function findTemplate(
  id: number,
  language: string,
): Promise<TemplateDetails | null> {
  const [template, items] = await Promise.all([
    pool.query<TemplateListItem>(`${TEMPLATE_SELECT} WHERE t.id = $1`, [id]),
    pool.query<TemplateItem>(
      `SELECT ti.module_id AS "moduleId", ti.position,
         tr.title, m.estimated_minutes AS "estimatedMinutes",
         tr.content_blocks @> '[{"type":"video"}]' AS "hasVideo",
         EXISTS (SELECT 1 FROM jsonb_array_elements(tr.content_blocks) b
                 WHERE b->>'type' <> 'video') AS "hasWalkthrough",
         EXISTS (SELECT 1 FROM questions q
                 WHERE q.module_id = m.id AND q.language = tr.language AND q.active
         ) AS "hasQuiz"
       FROM template_items ti
       JOIN modules m ON m.id = ti.module_id
       -- vælger én oversættelse pr. modul: brugerens sprog, ellers engelsk, ellers modulets eget
       JOIN LATERAL (
         SELECT mt.title, mt.content_blocks, mt.language
         FROM module_translations mt
         WHERE mt.module_id = m.id
         ORDER BY CASE
           WHEN mt.language = $2 THEN 0
           WHEN mt.language = $3 THEN 1
           ELSE 2
         END
         LIMIT 1
       ) tr ON true
       WHERE ti.template_id = $1
       ORDER BY ti.position`,
      [id, language, FALLBACK_LANGUAGE],
    ),
  ]);
  if (!template.rows[0]) return null;
  return { ...template.rows[0], items: items.rows };
}

// opretter en fælles skabelon
export async function createTemplate(
  input: TemplateInput,
): Promise<SaveTemplateResult> {
  return inTransaction(async (client) => {
    const created = await client.query<{ id: number }>(
      `INSERT INTO templates (name, job_role, language)
       VALUES ($1, $2, $3)
       RETURNING id`,
      [input.name.trim(), input.jobRole, input.language],
    );
    const id = created.rows[0].id;
    if (!(await replaceItems(client, id, input.moduleIds))) {
      return { ok: false, reason: "unknown_module" };
    }
    return { ok: true, id };
  });
}

// Opdaterer en skabelon. Planer, der allerede er kopieret fra den, ændres ikke
export async function updateTemplate(
  id: number,
  input: TemplateInput,
): Promise<SaveTemplateResult> {
  return inTransaction(async (client) => {
    const updated = await client.query(
      `UPDATE templates
            SET name = $2, job_role = $3, language = $4, updated_at = now()
            WHERE id = $1`,
      [id, input.name.trim(), input.jobRole, input.language],
    );
    if (updated.rowCount === 0) return { ok: false, reason: "not_found" };

    if (!(await replaceItems(client, id, input.moduleIds))) {
      return { ok: false, reason: "unknown_module" };
    }
    return { ok: true, id };
  });
}

// Erstatter skabelonens moduler: de gamle slettes, og de nye indsættes i den valgte rækkefølge.
// Kun fælles moduler (department_id IS NULL) kan komme i en skabelon.
// false, hvis et modul ikke findes eller er lokalt
async function replaceItems(
  client: PoolClient,
  templateId: number,
  moduleIds: number[],
): Promise<boolean> {
  await client.query("DELETE FROM template_items WHERE template_id = $1", [
    templateId,
  ]);

  const inserted = await client.query(
    `INSERT INTO template_items (template_id, module_id, position)
        SELECT $1, x.module_id, x.ord - 1
        FROM unnest($2::int[]) WITH ORDINALITY AS x(module_id, ord)
        JOIN modules m ON m.id = x.module_id
        WHERE m.department_id IS NULL`,
    [templateId, moduleIds],
  );
  return inserted.rowCount === moduleIds.length;
}

// Kører work i en transaktion. Er resultatet en fejl, fortrydes alt
async function inTransaction(
  work: (client: PoolClient) => Promise<SaveTemplateResult>,
): Promise<SaveTemplateResult> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await work(client);
    await client.query(result.ok ? "COMMIT" : "ROLLBACK");
    return result;
  } catch (err) {
    await client.query("ROLLBACK");
    // 23503 = foreign_key_violation: et modul-id findes ikke
    if ((err as { code?: string }).code === "23503") {
      return { ok: false, reason: "unknown_module" };
    }
    throw err;
  } finally {
    client.release();
  }
}
