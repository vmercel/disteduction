import { supabase } from '../lib/supabase';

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
  const { data, error } = await supabase.from('courses').select('*').eq('id', courseId).single();
  if (error) throw error;
  return data;
}

