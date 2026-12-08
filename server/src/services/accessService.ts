import { pool } from "../db/pool";
import { missingEmail } from "../mail/templates";
import { AccessItem } from "../types/access";
import { sendMail } from "./mailService";

// 23503 = brud på en foreign key: brugeren eller systemet findes ikke
function notFound(err: unknown): boolean {
  return (err as { code?: string }).code === "23503";
}

// Alle systemer med brugerens svar. LEFT JOIN, så systemer, brugeren ikke har svaret på endnu, også vises
export async function listAccessItems(userId: number): Promise<AccessItem[]> {
  const result = await pool.query<AccessItem>(
    `SELECT s.id, name, category, COALESCE(has_access, false) AS "hasAccess", checked_at AS "checkedAt", reported_at AS "reportedAt"
    FROM systems s
    LEFT JOIN access_checklists a ON a.system_id = s.id AND a.user_id = $1
    ORDER BY lower(name)`,
    [userId],
  );
  return result.rows;
}

// Gemmer svaret (upsert). checked_at sættes kun, når adgangen er bekræftet
export async function setAccess(
  userId: number,
  systemId: number,
  hasAccess: boolean,
): Promise<Pick<AccessItem, "hasAccess" | "checkedAt"> | null> {
  try {
    const result = await pool.query<
      Pick<AccessItem, "hasAccess" | "checkedAt">
    >(
      `INSERT INTO access_checklists (user_id, system_id, has_access, checked_at)
        VALUES ($1, $2, $3, CASE WHEN $3 THEN now() ELSE null END )
        ON CONFLICT (user_id, system_id) DO UPDATE SET has_access = EXCLUDED.has_access, checked_at = EXCLUDED.checked_at
        RETURNING has_access as "hasAccess", checked_at AS "checkedAt"
        `,
      [userId, systemId, hasAccess],
    );
    return result.rows[0];
  } catch (err) {
    if (notFound(err)) return null;
    throw err;
  }
}

// Melder en manglende adgang: nulstiller svaret, gemmer tidspunktet og sender mail til admin
export async function reportMissing(
  userId: number,
  systemId: number,
): Promise<Pick<AccessItem, "reportedAt"> | null> {
  try {
    const result = await pool.query<Pick<AccessItem, "reportedAt">>(
      `INSERT INTO access_checklists (user_id, system_id, has_access, checked_at, reported_at)
      VALUES ($1, $2, false, null, now())
      ON CONFLICT (user_id, system_id) DO UPDATE
      SET has_access = EXCLUDED.has_access,
      checked_at = EXCLUDED.checked_at,
      reported_at = EXCLUDED.reported_at
      RETURNING reported_at as "reportedAt"`,
      [userId, systemId],
    );

    const info = await pool.query<{
      employeeName: string;
      systemName: string;
      departmentId: number;
    }>(
      `SELECT u.name AS "employeeName", s.name AS "systemName", u.department_id AS "departmentId"
      FROM users u, systems s
      WHERE u.id = $1  AND s.id = $2`,
      [userId, systemId],
    );
    const { employeeName, systemName, departmentId } = info.rows[0];

    const admins = await pool.query<{ email: string }>(
      `SELECT email from users
      WHERE role = 'admin'
      AND status = 'active'
      AND department_id = $1`,
      [departmentId],
    );
    for (const admin of admins.rows) {
      try {
        await sendMail(missingEmail(admin.email, systemName, employeeName));
      } catch (err) {
        console.error(
          `Mail om manglende adgang til ${admin.email} blev ikke sendt:`,
          err,
        );
      }
    }
    return result.rows[0];
  } catch (err) {
    if (notFound(err)) return null;
    throw err;
  }
}
