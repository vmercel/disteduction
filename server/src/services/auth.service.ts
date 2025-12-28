import { supabase } from './supabase';

export type UserRole = 'teacher' | 'student';

export interface AuthUser {
  id: string;
  email?: string;
  role: UserRole;
  name: string;
  studentNumber?: string;
}

// Teacher authentication
export async function signUpTeacher(email: string, password: string, name: string, phone?: string, institution?: string) {
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email,
    password,
  });

  if (authError) throw authError;
  if (!authData.user) throw new Error('Failed to create account');

  const { error: profileError } = await supabase
    .from('teachers')
    .insert({
      id: authData.user.id,
      email,
      name,
      phone: phone || null,
      institution: institution || null,
    });

  if (profileError) throw profileError;

  return authData;
}

export async function signInTeacher(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) throw error;
  
  return data;
}

// Student authentication (PIN-based)
export async function signInStudent(studentNumber: string, pin: string) {
  // Query student by student number
  const { data: students, error: queryError } = await supabase
    .from('students')
    .select('*')
    .eq('student_number', studentNumber)
    .single();

  if (queryError || !students) {
    throw new Error('Invalid student number or PIN');
  }

  // Check PIN expiry
  const pinExpiry = new Date(students.pin_expiry);
  if (pinExpiry < new Date()) {
    throw new Error('PIN has expired. Please contact your teacher.');
  }

  // Verify PIN using SHA-256 hash
  const Crypto = require('expo-crypto');
  const pinHash = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    pin
  );
  const isValidPin = pinHash === students.pin_hash;
  
  if (!isValidPin) {
    throw new Error('Invalid student number or PIN');
  }

  return students;
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) return null;

  // Check if teacher
  const { data: teacher } = await supabase
    .from('teachers')
    .select('*')
    .eq('id', user.id)
    .single();

  if (teacher) {
    return {
      id: teacher.id,
      email: teacher.email,
      role: 'teacher',
      name: teacher.name,
    };
  }

  return null;
}

export async function resetPassword(email: string) {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: 'yourapp://reset-password',
  });
  
  if (error) throw error;
}
