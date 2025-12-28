import { supabase } from '../../lib/supabase';
import type { AppUser, TeacherUser, StudentUser } from './types';

export async function signUpTeacher(
  email: string,
  password: string,
  name: string,
  phone?: string,
  institution?: string
) {
  const { data: authData, error: authError } = await supabase.auth.signUp({ email, password });
  if (authError) throw authError;
  if (!authData.user) throw new Error('Failed to create account');

  const { error: profileError } = await supabase.from('teachers').insert({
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
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
}

async function sha256Hex(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  const array = Array.from(new Uint8Array(digest));
  return array.map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function signInStudent(studentNumber: string, pin: string): Promise<StudentUser> {
  const { data: student, error } = await supabase
    .from('students')
    .select('*')
    .eq('student_number', studentNumber)
    .single();

  if (error || !student) throw new Error('Invalid student number or PIN');

  const pinExpiry = new Date(student.pin_expiry);
  if (pinExpiry < new Date()) {
    throw new Error('PIN has expired. Please contact your teacher.');
  }

  const pinHash = await sha256Hex(pin);
  const isValid = pinHash === student.pin_hash;
  if (!isValid) throw new Error('Invalid student number or PIN');

  return {
    id: student.id,
    role: 'student',
    name: student.name,
    student_number: student.student_number,
    phone: student.phone,
    email: student.email,
  };
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function getCurrentTeacher(): Promise<TeacherUser | null> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: teacher } = await supabase.from('teachers').select('*').eq('id', user.id).single();
  if (!teacher) return null;

  return {
    id: teacher.id,
    email: teacher.email,
    role: 'teacher',
    name: teacher.name,
  };
}

export function loadStudentSession(): StudentUser | null {
  try {
    const raw = localStorage.getItem('student_session');
    if (!raw) return null;
    return JSON.parse(raw) as StudentUser;
  } catch {
    return null;
  }
}

export function saveStudentSession(student: StudentUser | null) {
  if (!student) {
    localStorage.removeItem('student_session');
    return;
  }
  localStorage.setItem('student_session', JSON.stringify(student));
}

export async function getCurrentUser(): Promise<AppUser | null> {
  const teacher = await getCurrentTeacher();
  if (teacher) return teacher;
  const student = loadStudentSession();
  return student;
}

