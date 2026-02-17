import { create } from "zustand";
import { User } from "./use-auth";

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  phone: string;
  profilePhoto: string | null;
  verificationStatus: string;
  createdAt: string;
  updatedAt: string;
}

interface AuthState {
  user: User | null;
  profile: UserProfile | null;
  isLoading: boolean;
  profileLoading: boolean;
  profileError: string | null;
  
  setUser: (user: User | null) => void;
  setProfile: (profile: UserProfile | null) => void;
  setIsLoading: (isLoading: boolean) => void;
  setProfileLoading: (profileLoading: boolean) => void;
  setProfileError: (profileError: string | null) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  profile: null,
  isLoading: true,
  profileLoading: false,
  profileError: null,

  setUser: (user) => set({ user }),
  setProfile: (profile) => set({ profile }),
  setIsLoading: (isLoading) => set({ isLoading }),
  setProfileLoading: (profileLoading) => set({ profileLoading }),
  setProfileError: (profileError) => set({ profileError }),
}));
