import { supabase } from '../lib/supabase';

export interface Student {
  id: string;
  student_number: string;
  name: string;
  phone: string;
  email: string | null;
  pin_expiry: string;
  status: string;
  created_at: string;
}

export interface EnrollmentWithStudent extends Student {
  enrolled_at: string;
}

export function generatePIN(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

async function sha256Hex(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  const array = Array.from(new Uint8Array(digest));
  return array.map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function enrollStudent(
  courseId: string,
  studentNumber: string,
  name: string,
  phone: string,
  email?: string
): Promise<{ student: Student; pin: string }> {
  const pin = generatePIN();
  const pinHash = await sha256Hex(pin);
  const pinExpiry = new Date();
  pinExpiry.setDate(pinExpiry.getDate() + 30);

  const { data: existingStudent } = await supabase
    .from('students')
    .select('*')
    .eq('student_number', studentNumber)
    .single();

  let studentId: string;
  if (existingStudent) {
    const { data: updated, error } = await supabase
      .from('students')
      .update({
        name,
        phone,
        email: email || null,
        pin_hash: pinHash,
        pin_expiry: pinExpiry.toISOString(),
      })
      .eq('student_number', studentNumber)
      .select()
      .single();
    if (error) throw error;
    studentId = updated.id;
  } else {
    const { data: created, error } = await supabase
      .from('students')
      .insert({
        student_number: studentNumber,
        name,
        phone,
        email: email || null,
        pin_hash: pinHash,
        pin_expiry: pinExpiry.toISOString(),
        status: 'active',
      })
      .select()
      .single();
    if (error) throw error;
    studentId = created.id;
  }

  const { error: enrollError } = await supabase.from('enrollments').insert({
    course_id: courseId,
    student_id: studentId,
  });
  if (enrollError && enrollError.code !== '23505') throw enrollError;

  const { data: student, error: fetchError } = await supabase.from('students').select('*').eq('id', studentId).single();
  if (fetchError) throw fetchError;

  return { student, pin };
}

export async function getCourseStudents(courseId: string): Promise<EnrollmentWithStudent[]> {
  const { data, error } = await supabase
    .from('enrollments')
    .select(
      `
      enrolled_at,
      students (
        id,
        student_number,
        name,
        phone,
        email,
        pin_expiry,
        status,
        created_at
      )
    `
    )
    .eq('course_id', courseId);

  if (error) throw error;

  return (data || [])
    .map((enrollment: any) => ({
      ...enrollment.students,
      enrolled_at: enrollment.enrolled_at,
    }))
    .filter(Boolean);
}

export async function removeStudentFromCourse(courseId: string, studentId: string): Promise<void> {
  const { error } = await supabase
    .from('enrollments')
    .delete()
    .eq('course_id', courseId)
    .eq('student_id', studentId);
  if (error) throw error;
}

