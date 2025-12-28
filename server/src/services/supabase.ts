import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://fugmpdwzrjpjxzqvfdkn.supabase.co';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZ1Z21wZHd6cmpwanh6cXZmZGtuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY2MjQxOTAsImV4cCI6MjA4MjIwMDE5MH0.kheGi1AqOjFAulzmzSiq6bFmGMAQQFhlP4sm2E-O1y8';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

export type Database = {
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
      enrollments: {
        Row: {
          id: string;
          course_id: string;
          student_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          course_id: string;
          student_id: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          course_id?: string;
          student_id?: string;
          created_at?: string;
        };
      };
      exams: {
        Row: {
          id: string;
          course_id: string;
          title: string;
          status: 'draft' | 'published' | 'closed';
          time_limit_minutes: number;
          start_datetime: string;
          end_datetime: string;
          settings: any;
          created_at: string;
        };
        Insert: {
          id?: string;
          course_id: string;
          title: string;
          status?: 'draft' | 'published' | 'closed';
          time_limit_minutes: number;
          start_datetime: string;
          end_datetime: string;
          settings?: any;
          created_at?: string;
        };
        Update: {
          id?: string;
          course_id?: string;
          title?: string;
          status?: 'draft' | 'published' | 'closed';
          time_limit_minutes?: number;
          start_datetime?: string;
          end_datetime?: string;
          settings?: any;
          created_at?: string;
        };
      };
    };
  };
};
