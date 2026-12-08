export type ContentBlock =
  | { type: "text"; heading?: string; body: string }
  | { type: "video"; title: string; src: string; durationSeconds?: number }
  | {
      type: "walkthrough";
      title: string;
      steps: { title: string; body: string }[];
    };

export type VideoBlock = Extract<ContentBlock, { type: "video" }>;

export interface Module {
  id: number;
  category: string;
  estimatedMinutes: number;
  isPlaceholder: boolean;
  departmentId: number | null;
  language: string;
  title: string;
  contentBlocks: ContentBlock[];
  questionCount: number;
}

export interface QuizQuestion {
  id: number;
  category: string;
  text: string;
  options: string[];
}

export interface Quiz {
  moduleId: number;
  language: string;
  questions: QuizQuestion[];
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

export interface ModuleListItem {
  id: number;
  category: string;
  title: string;
  language: string;
  estimatedMinutes: number;
  isPlaceholder: boolean;
  departmentId: number | null;
  departmentName: string | null;
  hasVideo: boolean;
  hasWalkthrough: boolean;
  hasQuiz: boolean;
  questionCount: number;
  languages: string[];
  inMyPlan: boolean;
}
