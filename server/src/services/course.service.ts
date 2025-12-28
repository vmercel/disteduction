import { supabase } from './supabase';

export interface Course {
  id: string;
  teacher_id: string;
  name: string;
  code: string;
  description: string | null;
  academic_year: string;
  created_at: string;
}

export interface CreateCourseData {
  name: string;
  code: string;
  description?: string;
  academic_year: string;
}

export async function createCourse(teacherId: string, courseData: CreateCourseData): Promise<Course> {
  const { data, error } = await supabase
    .from('courses')
    .insert({
      teacher_id: teacherId,
      ...courseData,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function getTeacherCourses(teacherId: string): Promise<Course[]> {
  const { data, error } = await supabase
    .from('courses')
    .select('*')
    .eq('teacher_id', teacherId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function getCourseById(courseId: string): Promise<Course | null> {
  const { data, error } = await supabase
    .from('courses')
    .select('*')
    .eq('id', courseId)
    .single();

  if (error) throw error;
  return data;
}

export async function updateCourse(courseId: string, updates: Partial<CreateCourseData>): Promise<Course> {
  const { data, error } = await supabase
    .from('courses')
    .update(updates)
    .eq('id', courseId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteCourse(courseId: string): Promise<void> {
  const { error } = await supabase
    .from('courses')
    .delete()
    .eq('id', courseId);

  if (error) throw error;
}

export async function getCourseStats(courseId: string) {
  // Get enrollment count
  const { count: studentCount } = await supabase
    .from('enrollments')
    .select('*', { count: 'exact', head: true })
    .eq('course_id', courseId);

  // Get exam count
  const { count: examCount } = await supabase
    .from('exams')
    .select('*', { count: 'exact', head: true })
    .eq('course_id', courseId);

  // Get material count
  const { count: materialCount } = await supabase
    .from('materials')
    .select('*', { count: 'exact', head: true })
    .eq('course_id', courseId);

  return {
    students: studentCount || 0,
    exams: examCount || 0,
    materials: materialCount || 0,
  };
}
