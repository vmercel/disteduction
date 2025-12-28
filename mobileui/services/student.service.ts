import { supabase } from './supabase';
import * as Crypto from 'expo-crypto';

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

// Generate a 6-digit PIN
export function generatePIN(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// Hash PIN using SHA-256 (simple hashing for demo, use bcrypt in production)
export async function hashPIN(pin: string): Promise<string> {
  return await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    pin
  );
}

// Create or update student and enroll in course
export async function enrollStudent(
  courseId: string,
  studentNumber: string,
  name: string,
  phone: string,
  email?: string
): Promise<{ student: Student; pin: string }> {
  const pin = generatePIN();
  const pinHash = await hashPIN(pin);
  const pinExpiry = new Date();
  pinExpiry.setDate(pinExpiry.getDate() + 30); // 30 days from now

  // Check if student exists
  const { data: existingStudent } = await supabase
    .from('students')
    .select('*')
    .eq('student_number', studentNumber)
    .single();

  let studentId: string;

  if (existingStudent) {
    // Update existing student's PIN
    const { data: updatedStudent, error: updateError } = await supabase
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

    if (updateError) throw updateError;
    studentId = updatedStudent.id;
  } else {
    // Create new student
    const { data: newStudent, error: createError } = await supabase
      .from('students')
      .insert({
        student_number: studentNumber,
        name,
        phone,
        email: email || null,
        pin_hash: pinHash,
        pin_expiry: pinExpiry.toISOString(),
      })
      .select()
      .single();

    if (createError) throw createError;
    studentId = newStudent.id;
  }

  // Enroll in course (ignore if already enrolled)
  const { error: enrollError } = await supabase
    .from('enrollments')
    .insert({
      course_id: courseId,
      student_id: studentId,
    });

  if (enrollError && !enrollError.message.includes('duplicate')) {
    throw enrollError;
  }

  // Get the final student data
  const { data: student, error: fetchError } = await supabase
    .from('students')
    .select('*')
    .eq('id', studentId)
    .single();

  if (fetchError) throw fetchError;

  return { student, pin };
}

// Bulk enroll students from CSV data
export async function bulkEnrollStudents(
  courseId: string,
  studentsData: Array<{ student_number: string; name: string; phone: string; email?: string }>
): Promise<{ success: number; errors: Array<{ row: number; error: string }> }> {
  const results = {
    success: 0,
    errors: [] as Array<{ row: number; error: string }>,
  };

  for (let i = 0; i < studentsData.length; i++) {
    const studentData = studentsData[i];
    try {
      await enrollStudent(
        courseId,
        studentData.student_number,
        studentData.name,
        studentData.phone,
        studentData.email
      );
      results.success++;
    } catch (error: any) {
      results.errors.push({
        row: i + 1,
        error: error.message || 'Unknown error',
      });
    }
  }

  return results;
}

// Get enrolled students for a course
export async function getCourseStudents(courseId: string): Promise<EnrollmentWithStudent[]> {
  const { data, error } = await supabase
    .from('enrollments')
    .select(`
      enrolled_at,
      students (*)
    `)
    .eq('course_id', courseId)
    .order('enrolled_at', { ascending: false });

  if (error) throw error;

  return (data || []).map((enrollment: any) => ({
    ...enrollment.students,
    enrolled_at: enrollment.enrolled_at,
  }));
}

// Regenerate PIN for a student
export async function regenerateStudentPIN(studentId: string): Promise<string> {
  const pin = generatePIN();
  const pinHash = await hashPIN(pin);
  const pinExpiry = new Date();
  pinExpiry.setDate(pinExpiry.getDate() + 30);

  const { error } = await supabase
    .from('students')
    .update({
      pin_hash: pinHash,
      pin_expiry: pinExpiry.toISOString(),
    })
    .eq('id', studentId);

  if (error) throw error;

  return pin;
}

// Remove student from course
export async function removeStudentFromCourse(courseId: string, studentId: string): Promise<void> {
  const { error } = await supabase
    .from('enrollments')
    .delete()
    .eq('course_id', courseId)
    .eq('student_id', studentId);

  if (error) throw error;
}

// Get student's enrolled courses
export async function getStudentCourses(studentId: string) {
  const { data, error } = await supabase
    .from('enrollments')
    .select(`
      enrolled_at,
      courses (*)
    `)
    .eq('student_id', studentId)
    .order('enrolled_at', { ascending: false });

  if (error) throw error;

  return (data || []).map((enrollment: any) => ({
    ...enrollment.courses,
    enrolled_at: enrollment.enrolled_at,
  }));
}
