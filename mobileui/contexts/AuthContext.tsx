import React, { createContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '../services/supabase';
import { AuthUser, getCurrentUser, UserRole } from '../services/auth.service';

interface AuthContextType {
  user: AuthUser | null;
  studentData: any | null;
  loading: boolean;
  setUser: (user: AuthUser | null) => void;
  setStudentData: (data: any) => void;
  signOut: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [studentData, setStudentData] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check current session
    getCurrentUser().then((currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        const currentUser = await getCurrentUser();
        setUser(currentUser);
      } else {
        setUser(null);
        setStudentData(null);
      }
      setLoading(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setStudentData(null);
  };

  return (
    <AuthContext.Provider value={{ user, studentData, loading, setUser, setStudentData, signOut: handleSignOut }}>
      {children}
    </AuthContext.Provider>
  );
}
