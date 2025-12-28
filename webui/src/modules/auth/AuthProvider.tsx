import React, { createContext, useEffect, useMemo, useState } from 'react';
import { supabase } from '../../lib/supabase';
import type { AppUser, UserRole } from './types';
import { getCurrentUser, saveStudentSession } from './auth.service';

interface AuthContextValue {
  user: AppUser | null;
  loading: boolean;
  setUser: (user: AppUser | null) => void;
  setStudent: (student: AppUser | null) => void;
  signOut: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getCurrentUser()
      .then(setUser)
      .finally(() => setLoading(false));

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session?.user) {
        const current = await getCurrentUser();
        setUser(current);
      } else {
        setUser((prev) => (prev?.role === 'student' ? prev : null));
      }
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const setStudent = (student: AppUser | null) => {
    if (student?.role === 'student') {
      saveStudentSession(student);
      setUser(student);
    } else if (!student) {
      saveStudentSession(null);
      setUser(null);
    }
  };

  const signOut = async () => {
    saveStudentSession(null);
    await supabase.auth.signOut();
    setUser(null);
  };

  const value = useMemo<AuthContextValue>(
    () => ({ user, loading, setUser, setStudent, signOut }),
    [user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

