import { apiGet, apiPost } from "../lib/api";
import type {
  CreatedUser,
  CreateUserInput,
  UserListItem,
  UserOverviewItem,
  Colleague,
} from "../types/user";

export function getUsers(): Promise<UserOverviewItem[]> {
  return apiGet<UserOverviewItem[]>("/api/users");
}

export function getUser(id: number): Promise<UserListItem> {
  return apiGet<UserListItem>(`/api/users/${id}`);
}

export function createUser(input: CreateUserInput): Promise<CreatedUser> {
  return apiPost<CreatedUser>("/api/users", input);
}

export function resendInvitation(id: number): Promise<void> {
  return apiPost<void>(`/api/users/${id}/resend-invitation`);
}

export function getColleagues(): Promise<Colleague[]> {
  return apiGet<Colleague[]>("/api/users/colleagues");
}
