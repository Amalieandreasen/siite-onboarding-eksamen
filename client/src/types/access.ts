export interface AccessItem {
  id: number;
  name: string;
  category: string;
  hasAccess: boolean;
  checkedAt: string | null;
  reportedAt: string | null;
}

export interface AccessInput {
  hasAccess: boolean;
}
