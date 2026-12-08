import type { ContentBlock } from "../schemas/contentBlocks";

export interface ModuleView {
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
