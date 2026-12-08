import { pool } from "../db/pool";

export const PASS_PERCENT = 60;
const QUESTIONS_PER_QUIZ = 10;

export interface QuizQuestion {
  id: number;
  category: string;
  text: string;
  options: string[];
}

export interface QuizAnswer {
  questionId: number;
  selectedOption: number;
}

export interface QuizResult {
  scorePercent: number;
  passed: boolean;
  results: {
    questionId: number;
    selectedOption: number;
    correctOption: number;
    correct: boolean;
    explanation: string;
  }[];
}

// trækker 10 spørgsmål på skift fra modulets kategorier, så quizzen dækker hele modulet.
// row_number() nummererer spørgsmålene tilfældigt inden for hver kategori.
// ORDER BY n tager først et fra hver kategori, så et til fra hver osv.
export async function drawQuestions(
  moduleId: number,
  language: string,
): Promise<QuizQuestion[]> {
  const result = await pool.query<QuizQuestion>(
    `SELECT id, category, text, options
     FROM (
       SELECT id, category, text, options,
              row_number() OVER (PARTITION BY category ORDER BY random()) AS n
       FROM questions
       WHERE module_id = $1 AND language = $2 AND active
     ) per_category
     ORDER BY n, random()
     LIMIT $3`,
    [moduleId, language, QUESTIONS_PER_QUIZ],
  );
  return result.rows;
}

// Retter quizzen på serveren, så det rigtige svar aldrig sendes til browseren før aflevering.
// Forsøget og fremgangen gemmes i samme transaktion
export async function gradeQuiz(
  userId: number,
  moduleId: number,
  answers: QuizAnswer[],
): Promise<QuizResult> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const ids = answers.map((a) => a.questionId);
    const facit = await client.query<{
      id: number;
      correct_option: number;
      explanation: string;
    }>(
      `SELECT id, correct_option, explanation 
        FROM questions WHERE id = ANY($1::int[])`,
      [ids],
    );

    const byId = new Map(facit.rows.map((row) => [row.id, row]));

    // Routen har tjekket, at svarene passer til de trukne spørgsmål, så alle findes her
    const results = answers.map((answer) => {
      const question = byId.get(answer.questionId)!;
      return {
        questionId: answer.questionId,
        selectedOption: answer.selectedOption,
        correctOption: question.correct_option,
        correct: answer.selectedOption === question.correct_option,
        explanation: question.explanation,
      };
    });

    const correctCount = results.filter((r) => r.correct).length;
    const scorePercent = Math.round((correctCount / results.length) * 100);
    const passed = scorePercent >= PASS_PERCENT;

    // Kun svarene gemmes, ikke forklaringerne, som findes på spørgsmålet
    await client.query(
      `INSERT INTO quiz_attempts (user_id, module_id, score_percent, answers)
        VALUES ($1, $2, $3, $4)`,
      [
        userId,
        moduleId,
        scorePercent,
        JSON.stringify(
          results.map(({ questionId, selectedOption, correct }) => ({
            questionId,
            selectedOption,
            correct,
          })),
        ),
      ],
    );

    // Et gennemført modul forbliver gennemført, også hvis brugeren tager quizzen igen og dumper
    await client.query(
      `INSERT INTO module_progress (user_id, module_id, status, started_at, completed_at)
        VALUES ($1, $2, $3::text, now(),
            CASE WHEN $3::text = 'completed' THEN now() END)
        ON CONFLICT (user_id, module_id) DO UPDATE SET
            status = CASE WHEN module_progress.status = 'completed'
                THEN 'completed' ELSE EXCLUDED.status END,
        started_at = COALESCE(module_progress.started_at, EXCLUDED.started_at),
        completed_at = COALESCE(module_progress.completed_at, EXCLUDED.completed_at) `,
      [userId, moduleId, passed ? "completed" : "in_progress"],
    );

    await client.query("COMMIT");
    return { scorePercent, passed, results };
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}
