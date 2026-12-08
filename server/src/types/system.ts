export interface SystemItem {
  id: number;
  name: string;
  category: string;
  updatedAt: string;
}

export interface SystemInput {
  name: string;
  category: string;
}

export type SaveSystemResult =
  | { ok: true; system: SystemItem }
  | { ok: false; reason: "not_found" | "duplicate_name" };
