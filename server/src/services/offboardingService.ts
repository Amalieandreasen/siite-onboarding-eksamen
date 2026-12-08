import { pool } from "../db/pool";
import type {
  OffboardingCaseSummary,
  OffboardingTemplateItem,
  OffboardingTemplateItemInput,
  CreateCaseInput,
  CreateCaseResult,
  OffboardingTask,
  OffboardingCaseDetail,
  UpdateTaskInput,
  UpdateTaskResult,
  OffboardingReason,
  MyTask,
} from "../types/offboarding";

// Kolonnerne genbruges i flere forespørgsler. AS "updatedAt" omdøber til camelCase, så det passer til typerne.
const TEMPLATE_ITEM_COLUMNS = `id, category, text, position, options, updated_at as "updatedAt", translations `;

export async function listTemplateItems(): Promise<OffboardingTemplateItem[]> {
  const result = await pool.query<OffboardingTemplateItem>(
    `SELECT ${TEMPLATE_ITEM_COLUMNS} FROM offboarding_template_items ORDER BY position`,
  );
  return result.rows;
}

// Ny opgave kommer sidst i skabelonen (0, hvis den er tom)
export async function createTemplateItem(
  input: OffboardingTemplateItemInput,
): Promise<OffboardingTemplateItem> {
  const result = await pool.query<OffboardingTemplateItem>(
    `INSERT INTO offboarding_template_items (category, text, options, position, translations)
      VALUES ($1, $2, $3, (SELECT COALESCE(MAX(position) + 1, 0) FROM offboarding_template_items), $4)
     RETURNING ${TEMPLATE_ITEM_COLUMNS}`,
    [
      input.category,
      input.text,
      JSON.stringify(input.options),
      JSON.stringify(input.translations),
    ],
  );
  return result.rows[0];
}

export async function updateTemplateItem(
  id: number,
  input: OffboardingTemplateItemInput,
): Promise<OffboardingTemplateItem | null> {
  const result = await pool.query<OffboardingTemplateItem>(
    `UPDATE offboarding_template_items
    SET category = $2, text = $3, options = $4, updated_at = now(), translations = $5
    WHERE id = $1
    RETURNING ${TEMPLATE_ITEM_COLUMNS}`,
    [
      id,
      input.category,
      input.text,
      JSON.stringify(input.options),
      JSON.stringify(input.translations),
    ],
  );
  // null, hvis der ikke fandtes en opgave med det id
  return result.rows[0] ?? null;
}

// Alle sager med fremgang. Åbne sager vises først.
export async function listCases(): Promise<OffboardingCaseSummary[]> {
  // ::text på datoen, så den ikke flyttes en dag pga. tidszone
  const result = await pool.query<OffboardingCaseSummary>(
    `SELECT c.id, c.user_id AS "userId", u.name AS "employeeName",
        d.name AS "departmentName", c.reason,
        c.start_date::text AS "startDate",
        count(t.id) FILTER (WHERE t.status = 'done')::int AS "doneCount",
        count(t.id)::int AS "totalCount",
        c.closed_at AS "closedAt"
     FROM offboarding_cases c
     JOIN users u ON u.id = c.user_id
     JOIN departments d ON d.id = u.department_id
     LEFT JOIN offboarding_tasks t ON t.case_id = c.id
     GROUP BY c.id, u.name, d.name
     ORDER BY c.closed_at IS NOT NULL, c.start_date`,
  );
  return result.rows;
}

// Opretter sagen og kopierer skabelonens opgaver ind i en transaktion,
// så der ikke kan opstå en sag uden opgaver
export async function createCase(
  adminId: number,
  input: CreateCaseInput,
): Promise<CreateCaseResult> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const user = await client.query<{ id: number }>(
      `SELECT 1 FROM users 
      WHERE id = $1 AND status <> 'offboarded'`,
      [input.userId],
    );
    if (user.rowCount === 0) {
      await client.query("ROLLBACK");
      return { ok: false, reason: "unknown_employee" };
    }

    const created = await client.query<{ id: number }>(
      `INSERT INTO offboarding_cases (user_id, reason, start_date, created_by)
      VALUES ( $1, $2, $3, $4)
     RETURNING id`,
      [input.userId, input.reason, input.startDate, adminId],
    );
    const caseId = created.rows[0].id;

    // Kopi, så senere ændringer i skabelonen ikke rammer åbne sager
    await client.query(
      `INSERT INTO offboarding_tasks (case_id, category, text, position, options, translations)
      SELECT $1, category, text, position, options, translations
       FROM offboarding_template_items`,
      [caseId],
    );

    await client.query("COMMIT");
    return { ok: true, id: caseId };
  } catch (err) {
    await client.query("ROLLBACK");
    // 23505 = brud på det unikke index: medarbejderen har allerede en åben sag
    if ((err as { code?: string }).code === "23505") {
      return { ok: false, reason: "has_offboarding_case" };
    }
    throw err;
  } finally {
    client.release();
  }
}

// Én sag med tjekliste. null, hvis sagen ikke findes
export async function getCase(
  caseId: number,
): Promise<OffboardingCaseDetail | null> {
  // Sagen og opgaverne hentes samtidig
  const [caseResult, tasksResult] = await Promise.all([
    pool.query<Omit<OffboardingCaseDetail, "tasks">>(
      // LEFT JOIN plans: jobrollen vises kun, hvis medarbejderen har en plan
      `SELECT c.id, c.user_id AS "userId", u.name AS "employeeName",
        d.name AS "departmentName", c.reason,
        c.start_date::text AS "startDate",
        count(t.id) FILTER (WHERE t.status = 'done')::int AS "doneCount",
        count(t.id)::int AS "totalCount",
        c.closed_at AS "closedAt",
          tp.job_role AS "jobRole"
       FROM offboarding_cases c
       JOIN users u ON u.id = c.user_id
       JOIN departments d ON d.id = u.department_id
       LEFT JOIN offboarding_tasks t ON t.case_id = c.id
       LEFT JOIN plans p ON p.user_id = c.user_id
       LEFT JOIN templates tp ON tp.id = p.template_id
       WHERE c.id = $1
       GROUP BY c.id, u.name, d.name, tp.job_role`,
      [caseId],
    ),
    pool.query<OffboardingTask>(
      `SELECT t.id, t.category, t.text, t.position, t.options, t.translations, t.status, t.choice,
          t.assigned_to AS "assignedToId", a.name AS "assignedToName",
          t.receiving_colleague_id AS "receivingColleagueId", r.name AS "receivingColleagueName",
          dn.name AS "doneByName", t.done_at AS "doneAt"
       FROM offboarding_tasks t
       LEFT JOIN users a ON a.id = t.assigned_to
       LEFT JOIN users r ON r.id = t.receiving_colleague_id
       LEFT JOIN users dn ON dn.id = t.done_by
       WHERE t.case_id = $1
       ORDER BY t.position`,
      [caseId],
    ),
  ]);

  if (!caseResult.rows[0]) return null;
  return { ...caseResult.rows[0], tasks: tasksResult.rows };
}

export async function updateTask(
  taskId: number,
  user: { id: number; role: string },
  input: UpdateTaskInput,
): Promise<UpdateTaskResult> {
  // 1. Hent det, vi skal bruge til at tjekke reglerne
  const found = await pool.query<{
    options: string[];
    assignedTo: number | null;
    closedAt: string | null;
  }>(
    `SELECT t.options, t.assigned_to AS "assignedTo",
        c.closed_at AS "closedAt"
     FROM offboarding_tasks t
     JOIN offboarding_cases c ON c.id = t.case_id
     WHERE t.id = $1`,
    [taskId],
  );
  const task = found.rows[0];

  // 2. Tjek reglerne i rækkefølge
  if (!task) return { ok: false, reason: "not_found" };
  if (task.closedAt) return { ok: false, reason: "closed" };

  // Kun admin eller den ansvarlige for opgaven må ændre den
  const isAdmin = user.role === "admin";
  const isAssignee = task.assignedTo === user.id;
  if (!isAdmin && !isAssignee) return { ok: false, reason: "forbidden" };

  // Valget skal være en af opgavens muligheder
  if (input.choice !== null && !task.options.includes(input.choice)) {
    return { ok: false, reason: "invalid_choice" };
  }

  // Kun admin kan flytte opgaven til en anden ansvarlig
  const assignedTo = isAdmin ? input.assignedToId : task.assignedTo;

  // Ansvarlig og modtagende kollega skal være aktive brugere.
  // Set fjerner dubletter, hvis det er den samme person
  const personIds = [assignedTo, input.receivingColleagueId].filter(
    (id): id is number => id !== null,
  );
  if (personIds.length > 0) {
    const valid = await pool.query<{ n: number }>(
      `SELECT count(*)::int AS n FROM users
      WHERE id = ANY($1) AND status = 'active'`,
      [personIds],
    );
    if (valid.rows[0].n !== new Set(personIds).size) {
      return { ok: false, reason: "invalid_person" };
    }
  }

  // 3. Gem. done_by og done_at styres i SQL
  await pool.query(
    `UPDATE offboarding_tasks
     SET assigned_to = $2, choice = $3, receiving_colleague_id = $4, status = $5,
         done_by = CASE WHEN $5 = 'done' THEN COALESCE(done_by, $6) ELSE NULL END,
         done_at = CASE WHEN $5 = 'done' THEN COALESCE(done_at, now()) ELSE NULL END
     WHERE id = $1`,
    [
      taskId,
      assignedTo,
      input.choice,
      input.receivingColleagueId,
      input.status,
      user.id,
    ],
  );
  return { ok: true };
}

// Lukker sagen. Ved "leaving" blokeres login, og aktive sessioner slettes,
// så adgangen lukkes med det samme. Intet andet slettes, så historikken bevares
export async function closeCase(
  caseId: number,
  admin: { id: number },
): Promise<"ok" | "not_found" | "closed"> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const found = await client.query<{
      userId: number;
      reason: OffboardingReason;
      closedAt: string | null;
    }>(
      `SELECT c.user_id AS "userId", c.reason, c.closed_at AS "closedAt"
       FROM offboarding_cases c
       WHERE c.id = $1`,
      [caseId],
    );
    const theCase = found.rows[0];
    if (!theCase) {
      await client.query("ROLLBACK");
      return "not_found";
    }
    if (theCase.closedAt) {
      await client.query("ROLLBACK");
      return "closed";
    }

    await client.query(
      `UPDATE offboarding_cases
       SET closed_at = now(), closed_by = $2
       WHERE id = $1`,
      [caseId, admin.id],
    );

    // Ved rolleskift beholder medarbejderen sit login
    if (theCase.reason === "leaving") {
      await client.query(
        `UPDATE users SET status = 'offboarded' WHERE id = $1`,
        [theCase.userId],
      );
      // userId gemmes i sessionens JSON ved login. ->> giver tekst, derfor String()
      await client.query(`DELETE FROM sessions WHERE sess->>'userId' = $1`, [
        String(theCase.userId),
      ]);
    }

    await client.query("COMMIT");
    return "ok";
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

// My tasks: åbne opgaver, man er ansvarlig for, på tværs af sager
// Opgaver i lukkede sager vises ikke
export async function listMyTasks(userId: number): Promise<MyTask[]> {
  const result = await pool.query<MyTask>(
    `SELECT t.id, t.category, t.text, t.position, t.options, t.translations, t.status, t.choice,
        t.assigned_to AS "assignedToId", a.name AS "assignedToName",
        t.receiving_colleague_id AS "receivingColleagueId", r.name AS "receivingColleagueName",
        dn.name AS "doneByName", t.done_at AS "doneAt",
        c.id AS "caseId", c.user_id AS "employeeId", u.name AS "employeeName",
        d.name AS "departmentName", c.reason, c.start_date::text AS "startDate"
     FROM offboarding_tasks t
     JOIN offboarding_cases c ON c.id = t.case_id
     JOIN users u ON u.id = c.user_id
     JOIN departments d ON d.id = u.department_id
     LEFT JOIN users a ON a.id = t.assigned_to
      LEFT JOIN users r ON r.id = t.receiving_colleague_id
      LEFT JOIN users dn ON dn.id = t.done_by
     WHERE t.assigned_to = $1 AND c.closed_at IS NULL
     ORDER BY c.start_date, t.position`,
    [userId],
  );
  return result.rows;
}
