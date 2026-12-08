import { apiGet, apiPost } from "../lib/api";
import type {
  LoginInput,
  ResetPasswordInput,
  User,
  Invitation,
} from "../types/auth";

export function login(input: LoginInput): Promise<User> {
  return apiPost<User>("/api/auth/login", input);
}

export function logout(): Promise<void> {
  return apiPost<void>("/api/auth/logout");
}

export function getMe(): Promise<User> {
  return apiGet<User>("/api/auth/me");
}

export function forgotPassword(email: string): Promise<void> {
  return apiPost<void>("/api/auth/forgot-password", { email });
}

export function resetPassword(input: ResetPasswordInput): Promise<void> {
  return apiPost<void>("/api/auth/reset-password", input);
}

export function getInvitation(token: string): Promise<Invitation> {
  return apiGet<Invitation>(
    `/api/auth/invitation?token=${encodeURIComponent(token)}`,
  );
}

export function acceptInvitation(input: ResetPasswordInput): Promise<void> {
  return apiPost<void>("/api/auth/accept-invitation", input);
}
