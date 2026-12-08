import argon2 from "argon2";
import type { Pool, PoolClient } from "pg";
import { createPlan } from "./planService";
import type {
  CreateUserWithPlanResult,
  PublicUser,
  UserRow,
  UserListItem,
  UserOverviewItem,
} from "../types/user";
import { pool } from "../db/pool";

const USER_COLUMNS = `id, name, email, password_hash, role, department_id, language, status`;

// find en bruger ud fra email
export async function findUserByEmail(email: string): Promise<UserRow | null> {
  const result = await pool.query<UserRow>(
    `SELECT ${USER_COLUMNS} FROM users WHERE email = $1`,
    [email.trim().toLowerCase()],
  );
  return result.rows[0] ?? null;
}

// find en bruger ud fra id
export async function findUserById(id: number): Promise<UserRow | null> {
  const result = await pool.query<UserRow>(
    `SELECT ${USER_COLUMNS} FROM users WHERE id = $1`,
    [id],
  );
  return result.rows[0] ?? null;
}

// Kun aktive brugere med et password kan logge ind. argon2 sammenligner med det hashede password
export async function verifyLogin(
  email: string,
  password: string,
): Promise<UserRow | null> {
  const user = await findUserByEmail(email);
  if (!user || user.status !== "active" || !user.password_hash) return null;

  const passwordOk = await argon2.verify(user.password_hash, password);
  return passwordOk ? user : null;
}

// Fjerner password_hash og omdøber felter, før brugeren sendes til frontend
export function toPublicUser(user: UserRow): PublicUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    departmentId: user.department_id,
    language: user.language,
  };
}

// Sletter alle en brugers sessioner, så de logges ud med det samme.
// Bruges, når et password nulstilles, så en evt. angriber også logges ud
export async function deleteUserSessions(userId: number): Promise<number> {
  const result = await pool.query(
    `DELETE FROM sessions WHERE sess->>'userId' = $1`,
    [String(userId)],
  );
  return result.rowCount ?? 0;
}

// sætter nyt password (glemt password)
export async function setPassword(
  userId: number,
  password: string,
): Promise<void> {
  const passwordHash = await argon2.hash(password);
  await pool.query(`UPDATE users SET password_hash = $1 WHERE id = $2`, [
    passwordHash,
    userId,
  ]);
}

// sætter password og aktiverer kontoen (invitation).
// Virker kun, hvis brugeren er inviteret
export async function activateUser(
  userId: number,
  password: string,
): Promise<boolean> {
  const passwordHash = await argon2.hash(password);
  const result = await pool.query(
    `UPDATE users SET password_hash = $1, status = 'active'
     WHERE id = $2 AND status = 'invited'`,
    [passwordHash, userId],
  );
  return result.rowCount === 1;
}

// Fælles SELECT til listen og en bruger, med afdelingens navn
const USER_LIST_SELECT = `
SELECT u.id, u.name, u.email, u.role, u.status, u.language,
u.department_id AS "departmentId", d.name AS "departmentName"
FROM users u
JOIN departments d ON d.id = u.department_id`;

// alle brugere på tværs af afdelinger med jobrolle og fremgang.
// LEFT JOIN, fordi admins og brugere uden plan også skal med (jobRole = null, 0 af 0)
export async function listUsers(): Promise<UserOverviewItem[]> {
  const result = await pool.query<UserOverviewItem>(
    `SELECT u.id, u.name, u.email, u.role, u.status, u.language,
            u.department_id AS "departmentId", d.name AS "departmentName",
            t.job_role AS "jobRole",
            COALESCE(prog.total, 0)::int AS "totalCount",
            COALESCE(prog.completed, 0)::int AS "completedCount"
     FROM users u
     JOIN departments d ON d.id = u.department_id
     LEFT JOIN plans p ON p.user_id = u.id
     LEFT JOIN templates t ON t.id = p.template_id
     LEFT JOIN LATERAL (
       -- kun aktive moduler i planen (fjernede har removed_at)
       SELECT count(*) AS total,
              count(*) FILTER (WHERE mp.status = 'completed') AS completed
       FROM plan_items pi
       LEFT JOIN module_progress mp
         ON mp.user_id = u.id AND mp.module_id = pi.module_id
       WHERE pi.plan_id = p.id AND pi.removed_at IS NULL
     ) prog ON true
     ORDER BY u.name`,
  );
  return result.rows;
}

// en bruger med afdelingen navn
export async function findUserListItem(
  id: number,
): Promise<UserListItem | null> {
  const result = await pool.query<UserListItem>(
    `${USER_LIST_SELECT} WHERE u.id = $1`,
    [id],
  );
  return result.rows[0] ?? null;
}

export async function createUser(
  input: {
    name: string;
    email: string;
    role: "employee" | "admin";
    departmentId: number;
    language: string;
  },
  db: Pool | PoolClient = pool,
): Promise<UserListItem | null> {
  try {
    // WITH: indsæt brugeren og hent afdelingens navn i samme kald
    const result = await db.query<UserListItem>(
      `WITH inserted AS (
         INSERT INTO users (name, email, role, department_id, language)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING id, name, email, role, status, language, department_id
       )
       SELECT i.id, i.name, i.email, i.role, i.status, i.language,
              i.department_id AS "departmentId", d.name AS "departmentName"
       FROM inserted i
       JOIN departments d ON d.id = i.department_id`,
      [
        input.name.trim(),
        input.email.trim().toLowerCase(),
        input.role,
        input.departmentId,
        input.language,
      ],
    );
    return result.rows[0];
  } catch (err) {
    // 23505 = unique_violation: emailen findes allerede
    if ((err as { code?: string }).code === "23505") return null;
    throw err;
  }
}

// Opretter brugeren og planen i samme transaktion, så der ikke opstår en medarbejder uden plan
export async function createUserWithPlan(
  input: Parameters<typeof createUser>[0],
  templateId: number | undefined,
): Promise<CreateUserWithPlanResult> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const user = await createUser(input, client);
    if (!user) {
      await client.query("ROLLBACK");
      return { ok: false, reason: "email_taken" };
    }

    if (templateId !== undefined) {
      const plan = await createPlan(client, user.id, templateId);
      if (!plan.ok) {
        await client.query("ROLLBACK");
        return { ok: false, reason: "unknown_template" };
      }
    }

    await client.query("COMMIT");
    return { ok: true, user };
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}
// Aktive kolleger til valget af ansvarlig og modtagende kollega
export async function listColleagues(): Promise<
  { id: number; name: string }[]
> {
  const result = await pool.query<{ id: number; name: string }>(
    `SELECT id, name FROM users
    WHERE status = 'active'
    ORDER BY name`,
  );
  return result.rows;
}
