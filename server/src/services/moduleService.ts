import { pool } from "../db/pool";
import type { ModuleListItem, ModuleView } from "../types/module";

const FALLBACK_LANGUAGE = "en";

// henter et modul på brugerens sprog. Findes det ikke, bruges engelsk og ellers et andet sprog
export async function findModule(
  id: number,
  language: string,
): Promise<ModuleView | null> {
  const result = await pool.query<ModuleView>(
    `SELECT m.id, m.category,
        m.estimated_minutes AS "estimatedMinutes",
        m.is_placeholder AS "isPlaceholder",
        m.department_id AS "departmentId",
        t.language, t.title,
        t.content_blocks AS "contentBlocks",
        (SELECT count(*)::int FROM questions q
        WHERE q.module_id = m.id AND q.language = t.language AND q.active
        ) AS "questionCount"
    FROM modules m
    JOIN module_translations t ON t.module_id = m.id
    WHERE m.id = $1
    ORDER BY CASE
        WHEN t.language = $2 THEN 0
        WHEN t.language = $3 THEN 1
        ELSE 2
    END
    LIMIT 1`,
    [id, language, FALLBACK_LANGUAGE],
  );
  return result.rows[0] ?? null;
}

// Moduloversigten. departmentId er null for admins, så de ser alle afdelingers moduler.
export async function listModules(
  userId: number,
  departmentId: number | null,
  language: string,
): Promise<ModuleListItem[]> {
  const result = await pool.query<ModuleListItem>(
    `SELECT m.id, m.category, tr.title, tr.language,
       m.estimated_minutes AS "estimatedMinutes",
       m.is_placeholder AS "isPlaceholder",
       m.department_id AS "departmentId", d.name AS "departmentName",
       tr.content_blocks @> '[{"type":"video"}]' AS "hasVideo",
       EXISTS (SELECT 1 FROM jsonb_array_elements(tr.content_blocks) b
               WHERE b->>'type' <> 'video') AS "hasWalkthrough",
       EXISTS (SELECT 1 FROM questions q
               WHERE q.module_id = m.id AND q.language = tr.language AND q.active
       ) AS "hasQuiz",
       (SELECT count(*)::int FROM questions q
        WHERE q.module_id = m.id AND q.language = tr.language AND q.active
       ) AS "questionCount",
        ARRAY(SELECT mt.language FROM module_translations mt
             WHERE mt.module_id = m.id ORDER BY mt.language) AS languages,
       EXISTS (SELECT 1 FROM plan_items pi
               JOIN plans p ON p.id = pi.plan_id
               WHERE p.user_id = $1 AND pi.module_id = m.id AND pi.removed_at IS NULL
       ) AS "inMyPlan"
     FROM modules m
     LEFT JOIN departments d ON d.id = m.department_id
     JOIN LATERAL (
       SELECT mt.title, mt.content_blocks, mt.language
       FROM module_translations mt
       WHERE mt.module_id = m.id
       ORDER BY CASE
         WHEN mt.language = $3 THEN 0
         WHEN mt.language = $4 THEN 1
         ELSE 2
       END
       LIMIT 1
     ) tr ON true
     WHERE $2::int IS NULL OR m.department_id IS NULL OR m.department_id = $2
     ORDER BY m.category, tr.title`,
    [userId, departmentId, language, FALLBACK_LANGUAGE],
  );
  return result.rows;
}
