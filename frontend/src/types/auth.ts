export type Role = "SUPER_ADMIN" | "TEACHER" | "STUDENT" | "PARENT";

export interface AuthUser {
  userId: string;
  fullName: string;
  email: string;
  role: Role;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  userId: string;
  fullName: string;
  email: string;
  role: Role;
}
