import { pool } from "../db/pool";
import type {
  SaveSystemResult,
  SystemInput,
  SystemItem,
} from "../types/system";

const SYSTEM_COLUMNS = `id, name, category, updated_at AS "updatedAt"`;

// 23505: navnet findes allerede, uden forskel på store og små bogstaver (idx_systems_name)
function isDuplicateName(err: unknown): boolean {
  return (err as { code?: string }).code === "23505";
}

export async function listSystems(): Promise<SystemItem[]> {
  const result = await pool.query<SystemItem>(
    `SELECT ${SYSTEM_COLUMNS} FROM systems ORDER BY name`,
  );
  return result.rows;
}

export async function createSystem(
  input: SystemInput,
): Promise<SaveSystemResult> {
  try {
    const result = await pool.query<SystemItem>(
      `INSERT INTO systems (name, category)
       VALUES ($1, $2)
       RETURNING ${SYSTEM_COLUMNS}`,
      [input.name, input.category],
    );
    return { ok: true, system: result.rows[0] };
  } catch (err) {
    if (isDuplicateName(err)) return { ok: false, reason: "duplicate_name" };
    throw err;
  }
}

export async function updateSystem(
  id: number,
  input: SystemInput,
): Promise<SaveSystemResult> {
  try {
    const result = await pool.query<SystemItem>(
      `UPDATE systems
       SET name = $2, category = $3, updated_at = now()
       WHERE id = $1
       RETURNING ${SYSTEM_COLUMNS}`,
      [id, input.name, input.category],
    );
    if (!result.rows[0]) return { ok: false, reason: "not_found" };
    return { ok: true, system: result.rows[0] };
  } catch (err) {
    if (isDuplicateName(err)) return { ok: false, reason: "duplicate_name" };
    throw err;
  }
}
