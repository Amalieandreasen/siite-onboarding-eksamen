// Transform-trinnet i ETL: laver teksten fra Siites quiz-dokument om til spørgsmål.
// Funktionen kender ikke databasen, så den kan testes for sig.

export type ParsedQuestion = {
  number: number;
  category: string;
  text: string;
  options: string[];
  correctOption: number;
  explanation: string;
};

const LETTERS = ["A", "B", "C", "D", "E", "F"];

// Fx "Del A. Request eller note"
const CATEGORY_LINE = /^Del ([A-Z])\.\s+(.+)$/;
// Fx "1. Hvad bruges en web request til?"
const QUESTION_LINE = /^(\d+)\.\s+(.+)$/;
// Fx "☐  A)  Udvikling af en helt ny hjemmeside" (mellemrum kan være tab eller nbsp)
const OPTION_LINE = /^☐\s*([A-Z])\)\s*(.+)$/;
const FACIT_HEADING = /^Del 2\. Facit/;

export function parseQuiz(rawText: string): ParsedQuestion[] {
  // Word-afsnit bliver til linjer. Tomme linjer fjernes
  const lines = rawText
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  const facitStart = lines.findIndex((line) => FACIT_HEADING.test(line));
  if (facitStart === -1) {
    throw new Error("Fandt ikke overskriften 'Del 2. Facit'");
  }

  const questions = parseQuestions(lines.slice(0, facitStart));
  const facit = parseFacit(lines.slice(facitStart + 1));

  // Kobler hvert spørgsmål med sit facit ud fra nummeret
  return questions.map((q) => {
    const answer = facit.get(q.number);
    if (!answer) {
      throw new Error(`Spørgsmål ${q.number} mangler i facit`);
    }
    const correctOption = LETTERS.indexOf(answer.letter);
    if (correctOption < 0 || correctOption >= q.options.length) {
      throw new Error(
        `Spørgsmål ${q.number}: svaret ${answer.letter} findes ikke`,
      );
    }
    return { ...q, correctOption, explanation: answer.explanation };
  });
}

type QuestionWithoutAnswer = Omit<
  ParsedQuestion,
  "correctOption" | "explanation"
>;

function parseQuestions(lines: string[]): QuestionWithoutAnswer[] {
  const questions: QuestionWithoutAnswer[] = [];
  let category: string | null = null;
  let current: QuestionWithoutAnswer | null = null;

  for (const line of lines) {
    const categoryMatch = line.match(CATEGORY_LINE);
    if (categoryMatch) {
      category = categoryMatch[2];
      current = null;
      continue;
    }

    // Spørgsmål tælles først, når quizzens første del er fundet
    if (!category) continue;

    const questionMatch = line.match(QUESTION_LINE);
    if (questionMatch) {
      current = {
        number: Number(questionMatch[1]),
        category,
        text: questionMatch[2],
        options: [],
      };
      questions.push(current);
      continue;
    }

    const optionMatch = line.match(OPTION_LINE);
    if (optionMatch && current) {
      current.options.push(optionMatch[2]);
    }
  }

  return questions;
}

// Facit-tabellen kommer ud som tre linjer pr. række: nummer, bogstav, forklaring
function parseFacit(lines: string[]) {
  const facit = new Map<number, { letter: string; explanation: string }>();

  // En række er: en linje kun med tal, en linje med et bogstav, og så forklaringen.
  // i += 2 springer de to næste linjer over, da de er brugt
  for (let i = 0; i + 2 < lines.length; i++) {
    if (/^\d+$/.test(lines[i]) && /^[A-Z]$/.test(lines[i + 1])) {
      facit.set(Number(lines[i]), {
        letter: lines[i + 1],
        explanation: lines[i + 2],
      });
      i += 2;
    }
  }

  return facit;
}
