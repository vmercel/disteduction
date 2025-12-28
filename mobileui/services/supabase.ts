import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';

const supabaseUrl = Constants.expoConfig?.extra?.supabaseUrl || process.env.EXPO_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = Constants.expoConfig?.extra?.supabaseAnonKey || process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '';

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('Supabase URL or Anon Key is missing. Please check your environment configuration.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// Types (will be expanded)
export interface Database {
  public: {
    Tables: {
      teachers: {
        Row: {
          id: string;
          email: string;
          name: string;
          phone: string | null;
          institution: string | null;
          created_at: string;
        };
        Insert: {
          id: string;
          email: string;
          name: string;
          phone?: string | null;
          institution?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          name?: string;
          phone?: string | null;
          institution?: string | null;
          created_at?: string;
        };
      };
      students: {
        Row: {
          id: string;
          student_number: string;
          name: string;
          phone: string;
          email: string | null;
          pin_hash: string;
          pin_expiry: string;
          status: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          student_number: string;
          name: string;
          phone: string;
          email?: string | null;
          pin_hash: string;
          pin_expiry: string;
          status?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          student_number?: string;
          name?: string;
          phone?: string;
          email?: string | null;
          pin_hash?: string;
          pin_expiry?: string;
          status?: string;
          created_at?: string;
        };
      };
      courses: {
        Row: {
          id: string;
          teacher_id: string;
          name: string;
          code: string;
          description: string | null;
          academic_year: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          teacher_id: string;
          name: string;
          code: string;
          description?: string | null;
          academic_year: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          teacher_id?: string;
          name?: string;
          code?: string;
          description?: string | null;
          academic_year?: string;
          created_at?: string;
        };
      };
    };
  };
}
