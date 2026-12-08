import { pool } from "../db/pool";
import type { ModuleView } from "../types/module";

// Antal trin i et modul: video, gennemgang og quiz, hvis de findes.
export function countSteps(module: ModuleView): number {
  const hasVideo = module.contentBlocks.some((b) => b.type === "video");
  const hasReading = module.contentBlocks.some((b) => b.type !== "video");
  const hasQuiz = module.questionCount > 0;
  return Number(hasVideo) + Number(hasReading) + Number(hasQuiz);
}

// Gemmer det trin, brugeren er nået til (upsert).
// GREATEST: fremgangen går ikke tilbage, hvis brugeren går et trin tilbage.
// Et gennemført modul forbliver gennemført, og started_at sættes kun første gang
export async function saveCurrentStep(
  userId: number,
  moduleId: number,
  step: number,
): Promise<void> {
  await pool.query(
    `INSERT INTO module_progress (user_id, module_id, status, current_step, started_at)
     VALUES ($1, $2, 'in_progress', $3, now())
     ON CONFLICT (user_id, module_id) DO UPDATE SET
       current_step = GREATEST(module_progress.current_step, EXCLUDED.current_step),
       status = CASE WHEN module_progress.status = 'completed'
                THEN 'completed' ELSE 'in_progress' END,
       started_at = COALESCE(module_progress.started_at, EXCLUDED.started_at)`,
    [userId, moduleId, step],
  );
}
