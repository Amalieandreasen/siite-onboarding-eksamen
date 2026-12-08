import type { Role } from "./auth";
import type { JobRole } from "./template";

export type UserStatus = "invited" | "active" | "offboarded";

export interface UserListItem {
  id: number;
  name: string;
  email: string;
  role: Role;
  status: UserStatus;
  language: string;
  departmentId: number;
  departmentName: string;
}

export interface UserOverviewItem extends UserListItem {
  jobRole: JobRole | null;
  completedCount: number;
  totalCount: number;
}

export interface CreateUserInput {
  name: string;
  email: string;
  role: Role;
  departmentId: number;
  language: string;
  templateId?: number;
}

export interface CreatedUser extends UserListItem {
  invitationSent: boolean;
}

export type Colleague = Pick<UserListItem, "id" | "name">;
