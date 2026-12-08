export type Role = "employee" | "admin";

export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
  departmentId: number;
  language: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface ResetPasswordInput {
  token: string;
  password: string;
}

export interface Invitation {
  name: string;
  email: string;
}
