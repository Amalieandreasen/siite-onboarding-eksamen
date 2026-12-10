// Transform-trinnet i ETL: laver teksten fra Siites quiz-dokument om til spørgsmål.
// Funktionen kender ikke databasen, så den kan testes for sig.
// den får rå tekst fra mammoth (extract) og retunrere spørgsmål
// som importQuiz.ts validerer med zod og gemmer (load)

export type ParsedQuestion = {
  number: number;
  category: string;
  text: string;
  options: string[];
  correctOption: number; //index i options: A = 0, B = 1 osv.
  explanation: string;
};

// Bruges til at lave facit.bogstavet om til et indeks med indexOf
const LETTERS = ["A", "B", "C", "D", "E", "F"];

// Regex-tegn brugt herunder:
// ^ og $  = start og slut på linjen, så hele linjen skal passe
// \d+     = et eller flere cifre
// [A-Z]   = et stort bogstav
// \s+     = mindst et mellemrum (også tab og nbsp), \s* = nul eller flere
// .+      = resten af linjen
// \. og \) = et rigtigt punktum og en rigtig parentes
// ( )     = fanger en del af linjen, så den kan læses som match[1], match[2]

// Fx "Del A. Request eller note" -> match[1] = "A", match[2] = "Request eller note"
const CATEGORY_LINE = /^Del ([A-Z])\.\s+(.+)$/;
// Fx "1. Hvad bruges en web request til?" -> match[1] = "1", match[2] = spørgsmålet
const QUESTION_LINE = /^(\d+)\.\s+(.+)$/;
// Fx "☐  A)  Udvikling af en helt ny hjemmeside" (mellemrum kan være tab eller nbsp)
// -> match[1] = "A", match[2] = svarteksten
const OPTION_LINE = /^☐\s*([A-Z])\)\s*(.+)$/;
// Overskriften, der skiller spørgsmålene fra facit
const FACIT_HEADING = /^Del 2\. Facit/;

export function parseQuiz(rawText: string): ParsedQuestion[] {
  // Word-afsnit bliver til linjer. Tomme linjer fjernes
  const lines = rawText
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  // Dokumentet deles i to: alt før "del 2. facit" er spørgsmål, alt efter er facit
  // findIndex giver -1, hvis overskriften ikke findes
  const facitStart = lines.findIndex((line) => FACIT_HEADING.test(line));
  if (facitStart === -1) {
    throw new Error("Fandt ikke overskriften 'Del 2. Facit'");
  }

  const questions = parseQuestions(lines.slice(0, facitStart));
  // +1 så selve overskriften ikke kommer med
  const facit = parseFacit(lines.slice(facitStart + 1));

  // Kobler hvert spørgsmål med sit facit ud fra nummeret
  return questions.map((q) => {
    const answer = facit.get(q.number);
    if (!answer) {
      throw new Error(`Spørgsmål ${q.number} mangler i facit`);
    }
    // "B" -> 1. Tjekker også at spørgsmål faktisk har så mange svarmuligheder.
    const correctOption = LETTERS.indexOf(answer.letter);
    if (correctOption < 0 || correctOption >= q.options.length) {
      throw new Error(
        `Spørgsmål ${q.number}: svaret ${answer.letter} findes ikke`,
      );
    }
    return { ...q, correctOption, explanation: answer.explanation };
  });
}

// Samme type som ParsedQuestion, men uden facit, som først kobles på til sidst
type QuestionWithoutAnswer = Omit<
  ParsedQuestion,
  "correctOption" | "explanation"
>;

// Går linjerne igennem en ad gangen og husker, hvilket kategori
// og hvilket spørgsmålvi er i. Hver linje er enten en kategori, et spørgsmål eller et svar
function parseQuestions(lines: string[]): QuestionWithoutAnswer[] {
  const questions: QuestionWithoutAnswer[] = [];
  let category: string | null = null;
  let current: QuestionWithoutAnswer | null = null;

  for (const line of lines) {
    // Ny kategori: husk den, og nustil spørgsmålet, så svar ikke havner forkert
    const categoryMatch = line.match(CATEGORY_LINE);
    if (categoryMatch) {
      category = categoryMatch[2];
      current = null;
      continue; //linjen er brugt, gå til næste linje
    }

    // Spørgsmål tælles først, når quizzens første del er fundet
    if (!category) continue;

    // Nyt spørgsmål: læg det i listen. Svarene tilføjes på de næste linjer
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

    // Svarmulighed: tilføjes til det nuværende spørgsmål.
    // Kun teksten gemmes, for rækkefølgen giver bogstavet (A = 0, B = 1 ...
    const optionMatch = line.match(OPTION_LINE);
    if (optionMatch && current) {
      current.options.push(optionMatch[2]);
    }
  }

  return questions;
}

// Facit-tabellen kommer ud som tre linjer pr. række: nummer, bogstav, forklaring
// returnerer et Map: spørgsmålsnummer -> bogstav og forklaring
function parseFacit(lines: string[]) {
  const facit = new Map<number, { letter: string; explanation: string }>();

  // Facit-tabellen kommer ud som tre linjer pr. række: nummer, bogstav, forklaring.
  // Finder vi en linje kun med tal efterfulgt af en linje kun med et bogstav,
  // er det starten på en række. Tabellens overskrift passer ikke og springes over.
  // i + 2 < lines.length: der skal være to linjer mere at læse.
  // i += 2 springer bogstav og forklaring over, da de er brugt,
  // så vi sammen med i++ lander på næste rækkes nummer.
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
