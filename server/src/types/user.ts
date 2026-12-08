// brugeren som den ligger i databasen
export interface UserRow {
  id: number;
  name: string;
  email: string;
  password_hash: string | null;
  role: "employee" | "admin";
  department_id: number;
  language: string;
  status: "invited" | "active" | "offboarded";
}

// brugeren som den sendes til frontend
export interface PublicUser {
  id: number;
  name: string;
  email: string;
  role: "employee" | "admin";
  departmentId: number;
  language: string;
}

export interface UserListItem {
  id: number;
  name: string;
  email: string;
  role: "employee" | "admin";
  status: "invited" | "active" | "offboarded";
  language: string;
  departmentId: number;
  departmentName: string;
}

export interface UserOverviewItem extends UserListItem {
  jobRole: "appointment_setter" | "salesperson" | null;
  completedCount: number;
  totalCount: number;
}

export type CreateUserWithPlanResult =
  | { ok: true; user: UserListItem }
  | { ok: false; reason: "email_taken" | "unknown_template" };
