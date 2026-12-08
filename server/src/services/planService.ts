import type { Pool, PoolClient } from "pg";
import { pool } from "../db/pool";
import type {
  CreatePlanResult,
  PlanItem,
  PlanView,
  PlanEditResult,
} from "../types/plan";

const FALLBACK_LANGUAGE = "en";

// Kopierer en skabelon til en ny plan for medarbejderen.
// db kan være poolen eller en client, så funktionen kan køre i den transaktion,
// der også opretter brugeren
export async function createPlan(
  db: Pool | PoolClient,
  userId: number,
  templateId: number,
): Promise<CreatePlanResult> {
  try {
    const result = await db.query<{ id: number }>(
      `WITH new_plan AS(
    INSERT INTO plans (user_id, template_id)
    VALUES ($1, $2)
    RETURNING id
    ),
    copied AS (
    INSERT INTO plan_items (plan_id, module_id, position, language)
    SELECT np.id, ti.module_id, ti.position, t.language
    FROM new_plan np
    JOIN template_items ti ON ti.template_id = $2
    JOIN templates t ON t.id = ti.template_id
    )
    SELECT id FROM new_plan`,
      [userId, templateId],
    );
    return { ok: true, planId: result.rows[0].id };
  } catch (err) {
    const code = (err as { code?: string }).code;
    // 23503 = foreign_key_violation: skabelonen findes ikke
    if (code === "23503") return { ok: false, reason: "unknown_template" };
    // 23505 = unique_violation: medarbejderen har allerede en plan
    if (code === "23505") return { ok: false, reason: "already_has_plan" };
    throw err;
  }
}

// Medarbejderens plan med fremgang pr. modul, vist på brugerens sprog
export async function findPlanForUser(
  userId: number,
  language: string,
): Promise<PlanView | null> {
  const plan = await pool.query<{
    planId: number;
    templateName: string;
    jobRole: PlanView["jobRole"];
  }>(
    `SELECT p.id AS "planId", t.name AS "templateName", t.job_role AS "jobRole"
     FROM plans p
     JOIN templates t ON t.id = p.template_id
     WHERE p.user_id = $1`,
    [userId],
  );
  if (!plan.rows[0]) return null;

  const items = await pool.query<Omit<PlanItem, "progressPercent">>(
    // stepCount: et trin for video, et for gennemgang (andre blokke) og et for quiz, hvis de findes.
    // Hvert udtryk giver true/false, og ::int gør det til 1/0, så de kan lægges sammen.
    // JOIN LATERAL: vælger en oversættelse pr. modul: brugerens sprog, ellers engelsk, ellers et andet
    `SELECT pi.id AS "planItemId", pi.module_id AS "moduleId", pi.position,
    tr.title, m.estimated_minutes AS "estimatedMinutes",
    (tr.content_blocks @> '[{"type":"video"}]')::int
         + (EXISTS (SELECT 1 FROM jsonb_array_elements(tr.content_blocks) b
                    WHERE b->>'type' <> 'video'))::int
         + (EXISTS (SELECT 1 FROM questions q
                    WHERE q.module_id = m.id AND q.language = tr.language AND q.active))::int
         AS "stepCount",
          COALESCE(mp.status, 'not_started') AS status,
       COALESCE(mp.current_step, 0) AS "currentStep",
       (SELECT max(qa.score_percent) FROM quiz_attempts qa
        WHERE qa.user_id = $1 AND qa.module_id = m.id) AS "bestScore",
       pi.deadline::text AS deadline
       FROM plan_items pi
     JOIN modules m ON m.id = pi.module_id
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
       LEFT JOIN module_progress mp ON mp.user_id = $1 AND mp.module_id = m.id
     WHERE pi.plan_id = $2 AND pi.removed_at IS NULL
     ORDER BY pi.position`,
    [userId, plan.rows[0].planId, language, FALLBACK_LANGUAGE],
  );

  // Fremgang i procent ud fra hvor mange trin, der er gennemført
  const withProgress: PlanItem[] = items.rows.map((item) => ({
    ...item,
    progressPercent:
      item.status === "completed"
        ? 100
        : item.stepCount === 0
          ? 0
          : Math.round((item.currentStep / item.stepCount) * 100),
  }));

  const completedCount = withProgress.filter(
    (i) => i.status === "completed",
  ).length;

  return {
    ...plan.rows[0],
    items: withProgress,
    completedCount,
    totalCount: withProgress.length,
    nextModuleId:
      withProgress.find((i) => i.status !== "completed")?.moduleId ?? null,
  };
}

// Tilføjer et modul sidst i medarbejderens plan.
// Et lokalt modul må kun tilføjes, hvis det hører til medarbejderens afdeling.
export async function addPlanItems(
  userId: number,
  moduleIds: number[],
  userDepartmentId: number,
): Promise<PlanEditResult> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await client.query(
      // unnest ... WITH ORDINALITY: laver listen af modul-id'er om til rækker med et løbenummer,
      // så modulerne lægges sidst i planen i den rækkefølge, de blev valgt
      `INSERT INTO plan_items (plan_id, module_id, position, language)
       SELECT p.id, m.id,
         COALESCE((SELECT max(pi.position) FROM plan_items pi
                   WHERE pi.plan_id = p.id AND pi.removed_at IS NULL), -1) + x.ord,
         t.language
       FROM plans p
       JOIN templates t ON t.id = p.template_id
       JOIN unnest($2::int[]) WITH ORDINALITY AS x(module_id, ord) ON true
       JOIN modules m ON m.id = x.module_id
         AND (m.department_id IS NULL OR m.department_id = $3)
       WHERE p.user_id = $1`,
      [userId, moduleIds, userDepartmentId],
    );

    if (result.rowCount !== moduleIds.length) {
      await client.query("ROLLBACK");
      return { ok: false, reason: "not_found" };
    }

    await client.query("COMMIT");
    return { ok: true };
  } catch (err) {
    await client.query("ROLLBACK");
    if ((err as { code?: string }).code === "23505") {
      return { ok: false, reason: "already_in_plan" };
    }
    throw err;
  } finally {
    client.release();
  }
}

// Fjerner et modul fra planen med soft delete. Fremgang og resultater bevares
export async function removePlanItem(
  userId: number,
  planItemId: number,
): Promise<PlanEditResult> {
  const result = await pool.query(
    `UPDATE plan_items pi
    SET removed_at = now()
    FROM plans p
    WHERE pi.id = $2 AND pi.plan_id = p.id AND p.user_id = $1
    AND pi.removed_at IS NULL`,
    [userId, planItemId],
  );
  return result.rowCount === 1
    ? { ok: true }
    : { ok: false, reason: "not_found" };
}

// Ny rækkefølge. Arrayet skal indeholde præcis planens aktive moduler
export async function reorderPlanItems(
  userId: number,
  planItemIds: number[],
): Promise<PlanEditResult> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    // Positionen bliver pladsen i listen, talt fra 0
    const updated = await client.query(
      `UPDATE plan_items pi
       SET position = x.ord - 1
       FROM plans p, unnest($2::int[]) WITH ORDINALITY AS x(id, ord)
       WHERE pi.id = x.id AND pi.plan_id = p.id AND p.user_id = $1
         AND pi.removed_at IS NULL`,
      [userId, planItemIds],
    );

    const active = await client.query<{ count: number }>(
      `SELECT count(*)::int AS count
       FROM plan_items pi
       JOIN plans p ON p.id = pi.plan_id
       WHERE p.user_id = $1 AND pi.removed_at IS NULL`,
      [userId],
    );

    // Alle aktive moduler skal være med i den nye rækkefølge, og ingen andre
    const count = planItemIds.length;
    if (updated.rowCount !== count || active.rows[0].count !== count) {
      await client.query("ROLLBACK");
      return { ok: false, reason: "invalid_order" };
    }

    await client.query("COMMIT");
    return { ok: true };
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}
