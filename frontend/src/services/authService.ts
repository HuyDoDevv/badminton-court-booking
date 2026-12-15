import type { UserRole } from "../types/domain";

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  full_name: string;
  phone: string;
  email: string;
  password: string;
}

export interface UpdateProfileRequest {
  full_name: string;
  phone: string;
}

export interface ChangePasswordRequest {
  current_password: string;
  new_password: string;
}

export const USE_MOCK_API = import.meta.env.VITE_USE_MOCK !== "false";

function wait(ms = 220) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

export function inferRoleFromEmail(email: string): UserRole {
  const normalized = email.trim().toLowerCase();
  if (normalized.startsWith("admin")) return "ADMIN";
  if (normalized.startsWith("staff")) return "STAFF";
  return "CUSTOMER";
}

export const authService = {
  async login(payload: LoginRequest): Promise<{ role: UserRole }> {
    await wait();
    return { role: inferRoleFromEmail(payload.email) };
  },

  async register(_payload: RegisterRequest): Promise<{ role: UserRole }> {
    await wait();
    return { role: "CUSTOMER" };
  },

  async requestPasswordReset(_email: string): Promise<void> {
    await wait();
  },

  async resetPassword(_token: string, _newPassword: string): Promise<void> {
    await wait();
  },

  async updateProfile(_payload: UpdateProfileRequest): Promise<void> {
    await wait(160);
  },

  async changePassword(_payload: ChangePasswordRequest): Promise<void> {
    await wait(180);
  },
};
