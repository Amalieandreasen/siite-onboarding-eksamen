import { pool } from "../db/pool";

export interface Department {
  id: number;
  name: string;
  country: string;
  defaultLanguage: string;
}

// alle afdelinger sorteret efter navn
export async function listDepartments(): Promise<Department[]> {
  const result = await pool.query<Department>(
    `SELECT id, name, country, default_language AS "defaultLanguage"
        FROM departments
        ORDER BY name`,
  );
  return result.rows;
}

// en afdeling ud fra id
export async function findDepartment(id: number): Promise<Department | null> {
  const result = await pool.query<Department>(
    `SELECT id, name, country, default_language AS "defaultLanguage"
        FROM departments
        WHERE id = $1`,
    [id],
  );
  return result.rows[0] ?? null;
}

export interface DepartmentInput {
  name: string;
  country: string;
  defaultLanguage: string;
}

export type SaveDepartmentResult =
  | { ok: true; department: Department }
  | { ok: false; reason: "not_found" | "duplicate_name" };

const DEPARTMENT_COLUMNS = `id, name, country, default_language AS "defaultLanguage"`;

// 23505: navnet findes allerede (UNIQUE på departments.name)
function isDuplicateName(err: unknown): boolean {
  return (err as { code?: string }).code === "23505";
}

export async function createDepartment(
  input: DepartmentInput,
): Promise<SaveDepartmentResult> {
  try {
    const result = await pool.query<Department>(
      `INSERT INTO departments (name, country, default_language)
      VALUES ($1, $2, $3)
      RETURNING ${DEPARTMENT_COLUMNS}`,
      [input.name, input.country, input.defaultLanguage],
    );
    return { ok: true, department: result.rows[0] };
  } catch (err) {
    if (isDuplicateName(err)) return { ok: false, reason: "duplicate_name" };
    throw err;
  }
}

export async function updateDepartment(
  id: number,
  input: DepartmentInput,
): Promise<SaveDepartmentResult> {
  try {
    const result = await pool.query<Department>(
      `UPDATE departments
      SET name = $2, country = $3, default_language = $4
      WHERE id = $1
      RETURNING ${DEPARTMENT_COLUMNS}`,
      [id, input.name, input.country, input.defaultLanguage],
    );
    if (!result.rows[0]) return { ok: false, reason: "not_found" };
    return { ok: true, department: result.rows[0] };
  } catch (err) {
    if (isDuplicateName(err)) return { ok: false, reason: "duplicate_name" };
    throw err;
  }
}
