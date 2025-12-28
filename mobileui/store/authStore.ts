import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../services/supabase';
import { signInTeacher, signInStudent, signOut as authSignOut, getCurrentUser, AuthUser } from '../services/auth.service';

export interface StudentData {
  id: string;
  student_number: string;
  name: string;
  phone: string;
  email?: string;
}

interface AuthState {
  // State
  user: AuthUser | null;
  studentData: StudentData | null;
  loading: boolean;
  error: string | null;

  // Actions
  setUser: (user: AuthUser | null) => void;
  setStudentData: (data: StudentData | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;

  // Auth methods
  loginTeacher: (email: string, password: string) => Promise<void>;
  loginStudent: (studentNumber: string, pin: string) => Promise<void>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      // Initial state
      user: null,
      studentData: null,
      loading: false,
      error: null,

      // Setters
      setUser: (user) => set({ user, error: null }),
      setStudentData: (data) => set({ studentData: data, error: null }),
      setLoading: (loading) => set({ loading }),
      setError: (error) => set({ error }),

      // Login teacher
      loginTeacher: async (email: string, password: string) => {
        set({ loading: true, error: null });
        try {
          const user = await signInTeacher(email, password);
          set({ user, loading: false });
        } catch (error: any) {
          set({ error: error.message, loading: false });
          throw error;
        }
      },

      // Login student
      loginStudent: async (studentNumber: string, pin: string) => {
        set({ loading: true, error: null });
        try {
          const student = await signInStudent(studentNumber, pin);
          set({ studentData: student, loading: false });
        } catch (error: any) {
          set({ error: error.message, loading: false });
          throw error;
        }
      },

      // Logout
      logout: async () => {
        set({ loading: true });
        try {
          await authSignOut();
          set({ user: null, studentData: null, loading: false, error: null });
        } catch (error: any) {
          set({ error: error.message, loading: false });
          throw error;
        }
      },

      // Check authentication status
      checkAuth: async () => {
        set({ loading: true });
        try {
          const currentUser = await getCurrentUser();
          set({ user: currentUser, loading: false });
        } catch (error: any) {
          set({ user: null, loading: false });
        }
      },
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        user: state.user,
        studentData: state.studentData,
      }),
    }
  )
);
