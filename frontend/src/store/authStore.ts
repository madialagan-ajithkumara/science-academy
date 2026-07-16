import { create } from "zustand";
import type { AuthResponse, AuthUser } from "../types/auth";

interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  refreshToken: string | null;
  setSession: (auth: AuthResponse) => void;
  logout: () => void;
}

const STORAGE_KEY = "science-academy-auth";

function loadInitial(): Pick<AuthState, "user" | "accessToken" | "refreshToken"> {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return { user: null, accessToken: null, refreshToken: null };
    const parsed = JSON.parse(raw);
    return parsed;
  } catch {
    return { user: null, accessToken: null, refreshToken: null };
  }
}

export const useAuthStore = create<AuthState>((set) => ({
  ...loadInitial(),
  setSession: (auth) => {
    const user: AuthUser = {
      userId: auth.userId,
      fullName: auth.fullName,
      email: auth.email,
      role: auth.role,
    };
    sessionStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ user, accessToken: auth.accessToken, refreshToken: auth.refreshToken })
    );
    set({ user, accessToken: auth.accessToken, refreshToken: auth.refreshToken });
  },
  logout: () => {
    sessionStorage.removeItem(STORAGE_KEY);
    set({ user: null, accessToken: null, refreshToken: null });
  },
}));
