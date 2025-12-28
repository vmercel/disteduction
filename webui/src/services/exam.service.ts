import { supabase } from '../lib/supabase';

export interface ExamSettings {
  shuffle_questions: boolean;
  shuffle_options: boolean;
  allow_retakes: boolean;
  max_attempts: number;
  show_correct_answers: boolean;
  show_results_immediately?: boolean;
}

export interface Exam {
  id: string;
  course_id: string;
  material_id: string | null;
  title: string;
  status: 'draft' | 'published' | 'closed';
  time_limit_minutes: number;
  start_datetime: string;
  end_datetime: string;
  settings: ExamSettings;
  created_at: string;
}

export interface Question {
  id: string;
  exam_id: string;
  type: 'mcq' | 'fill_blank' | 'open_ended';
  text: string;
  options?: string[];
  correct_answer: any;
  points: number;
  grading_rubric?: any;
  order_index: number;
}

export interface CreateExamData {
  course_id: string;
  material_id?: string | null;
  title: string;
  time_limit_minutes: number;
  start_datetime: string;
  end_datetime: string;
  settings: ExamSettings;
}

export interface ExamAttempt {
  id: string;
  student_id: string;
  exam_id: string;
  started_at: string;
  submitted_at: string | null;
  status: 'in_progress' | 'submitted' | 'graded';
  total_score: number | null;
  max_score: number | null;
  percentage: number | null;
  graded_at: string | null;
}

export async function createExam(examData: CreateExamData): Promise<Exam> {
  const { data, error } = await supabase
    .from('exams')
    .insert({ ...examData, status: 'draft' })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function publishExam(examId: string): Promise<Exam> {
  const { data, error } = await supabase
    .from('exams')
    .update({ status: 'published' })
    .eq('id', examId)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function getCourseExams(courseId: string): Promise<Exam[]> {
  const { data, error } = await supabase
    .from('exams')
    .select('*')
    .eq('course_id', courseId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function getExamById(examId: string): Promise<Exam | null> {
  const { data, error } = await supabase.from('exams').select('*').eq('id', examId).single();
  if (error) throw error;
  return data;
}

export async function createQuestion(questionData: Omit<Question, 'id' | 'created_at'>): Promise<Question> {
  const { data, error } = await supabase.from('questions').insert(questionData).select().single();
  if (error) throw error;
  return data;
}

export async function getExamQuestions(examId: string): Promise<Question[]> {
  const { data, error } = await supabase
    .from('questions')
    .select('*')
    .eq('exam_id', examId)
    .order('order_index', { ascending: true });
  if (error) throw error;
  return data || [];
}

export async function startExamAttempt(studentId: string, examId: string): Promise<ExamAttempt> {
  const { data, error } = await supabase
    .from('exam_attempts')
    .insert({
      student_id: studentId,
      exam_id: examId,
      status: 'in_progress',
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function getStudentAttempt(studentId: string, examId: string): Promise<ExamAttempt | null> {
  const { data, error } = await supabase
    .from('exam_attempts')
    .select('*')
    .eq('student_id', studentId)
    .eq('exam_id', examId)
    .order('started_at', { ascending: false })
    .limit(1)
    .single();

  if (error && (error as any).code !== 'PGRST116') throw error;
  return data || null;
}

export async function saveAnswer(attemptId: string, questionId: string, response: string): Promise<void> {
  const { error } = await supabase.from('answers').upsert({
    attempt_id: attemptId,
    question_id: questionId,
    student_response: response,
  });
  if (error) throw error;
}

export async function submitExamAttempt(attemptId: string): Promise<ExamAttempt> {
  const { data, error } = await supabase
    .from('exam_attempts')
    .update({
      submitted_at: new Date().toISOString(),
      status: 'submitted',
    })
    .eq('id', attemptId)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function getStudentExams(studentId: string): Promise<Exam[]> {
  const { data, error } = await supabase
    .from('enrollments')
    .select(
      `
      course:courses (
        exams (*)
      )
    `
    )
    .eq('student_id', studentId);

  if (error) throw error;

  const exams: Exam[] = [];
  (data || []).forEach((enrollment: any) => {
    const courseExams = enrollment.course?.exams || [];
    exams.push(...courseExams.filter((exam: Exam) => exam.status === 'published'));
  });

  return exams;
}
