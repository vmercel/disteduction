-- Distance Education System Database Schema
-- This file contains all the table definitions for the system

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Teachers table
CREATE TABLE IF NOT EXISTS teachers (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  phone TEXT,
  institution TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Students table
CREATE TABLE IF NOT EXISTS students (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_number TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  pin_hash TEXT NOT NULL,
  pin_expiry TIMESTAMPTZ NOT NULL,
  status TEXT DEFAULT 'active',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Courses table
CREATE TABLE IF NOT EXISTS courses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  teacher_id UUID NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  code TEXT NOT NULL,
  description TEXT,
  academic_year TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Course enrollments
CREATE TABLE IF NOT EXISTS enrollments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  enrolled_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(course_id, student_id)
);

-- Materials table
CREATE TABLE IF NOT EXISTS materials (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  file_url TEXT NOT NULL,
  file_type TEXT NOT NULL,
  total_pages INTEGER,
  parsed_content TEXT,
  upload_date TIMESTAMPTZ DEFAULT NOW(),
  processing_status TEXT DEFAULT 'pending'
);

-- Exams table
CREATE TABLE IF NOT EXISTS exams (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  material_id UUID REFERENCES materials(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  status TEXT DEFAULT 'draft',
  time_limit_minutes INTEGER NOT NULL,
  start_datetime TIMESTAMPTZ NOT NULL,
  end_datetime TIMESTAMPTZ NOT NULL,
  settings JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Questions table
CREATE TABLE IF NOT EXISTS questions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  exam_id UUID NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  text TEXT NOT NULL,
  options JSONB,
  correct_answer JSONB NOT NULL,
  points NUMERIC NOT NULL,
  grading_rubric JSONB,
  order_index INTEGER NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Exam attempts table
CREATE TABLE IF NOT EXISTS exam_attempts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  exam_id UUID NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
  started_at TIMESTAMPTZ DEFAULT NOW(),
  submitted_at TIMESTAMPTZ,
  status TEXT DEFAULT 'in_progress',
  total_score NUMERIC,
  max_score NUMERIC,
  percentage NUMERIC,
  graded_at TIMESTAMPTZ
);

-- Answers table
CREATE TABLE IF NOT EXISTS answers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  attempt_id UUID NOT NULL REFERENCES exam_attempts(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  student_response TEXT,
  is_correct BOOLEAN,
  points_awarded NUMERIC,
  ai_feedback TEXT,
  ai_confidence NUMERIC,
  graded_at TIMESTAMPTZ
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_courses_teacher ON courses(teacher_id);
CREATE INDEX IF NOT EXISTS idx_enrollments_course ON enrollments(course_id);
CREATE INDEX IF NOT EXISTS idx_enrollments_student ON enrollments(student_id);
CREATE INDEX IF NOT EXISTS idx_materials_course ON materials(course_id);
CREATE INDEX IF NOT EXISTS idx_exams_course ON exams(course_id);
CREATE INDEX IF NOT EXISTS idx_questions_exam ON questions(exam_id);
CREATE INDEX IF NOT EXISTS idx_attempts_student ON exam_attempts(student_id);
CREATE INDEX IF NOT EXISTS idx_attempts_exam ON exam_attempts(exam_id);
CREATE INDEX IF NOT EXISTS idx_answers_attempt ON answers(attempt_id);

-- Row Level Security (RLS) Policies

-- Teachers can only see their own data
ALTER TABLE teachers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Teachers can view own profile" ON teachers FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Teachers can update own profile" ON teachers FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Teachers can create own profile" ON teachers FOR INSERT WITH CHECK (auth.uid() = id);

-- Teachers can see courses they created
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Teachers can view own courses" ON courses FOR SELECT USING (auth.uid() = teacher_id);
CREATE POLICY "Teachers can create courses" ON courses FOR INSERT WITH CHECK (auth.uid() = teacher_id);
CREATE POLICY "Teachers can update own courses" ON courses FOR UPDATE USING (auth.uid() = teacher_id);
CREATE POLICY "Teachers can delete own courses" ON courses FOR DELETE USING (auth.uid() = teacher_id);

-- Enable RLS on all tables
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE exams ENABLE ROW LEVEL SECURITY;
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE exam_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE answers ENABLE ROW LEVEL SECURITY;

-- Students table policies (public read for authentication)
CREATE POLICY "Public can read students for auth" ON students FOR SELECT USING (true);

-- Enrollments policies
CREATE POLICY "Teachers can manage enrollments for their courses" ON enrollments 
  FOR ALL USING (EXISTS (
    SELECT 1 FROM courses c WHERE c.id = enrollments.course_id AND c.teacher_id = auth.uid()
  ));

-- Materials policies
CREATE POLICY "Teachers can manage materials for their courses" ON materials 
  FOR ALL USING (EXISTS (
    SELECT 1 FROM courses c WHERE c.id = materials.course_id AND c.teacher_id = auth.uid()
  ));

-- Exams policies
CREATE POLICY "Teachers can manage exams for their courses" ON exams 
  FOR ALL USING (EXISTS (
    SELECT 1 FROM courses c WHERE c.id = exams.course_id AND c.teacher_id = auth.uid()
  ));

CREATE POLICY "Students can view published exams in enrolled courses" ON exams 
  FOR SELECT USING (
    status = 'published' AND EXISTS (
      SELECT 1 FROM enrollments e 
      JOIN students s ON s.id = e.student_id 
      WHERE e.course_id = exams.course_id
    )
  );

-- Questions policies
CREATE POLICY "Teachers can manage questions for their exams" ON questions 
  FOR ALL USING (EXISTS (
    SELECT 1 FROM exams ex 
    JOIN courses c ON c.id = ex.course_id 
    WHERE ex.id = questions.exam_id AND c.teacher_id = auth.uid()
  ));

CREATE POLICY "Students can view questions for published exams" ON questions 
  FOR SELECT USING (EXISTS (
    SELECT 1 FROM exams ex 
    WHERE ex.id = questions.exam_id AND ex.status = 'published'
  ));

-- Exam attempts policies
CREATE POLICY "Students can create their own attempts" ON exam_attempts 
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Students can view their own attempts" ON exam_attempts 
  FOR SELECT USING (true);

CREATE POLICY "Students can update their own attempts" ON exam_attempts 
  FOR UPDATE USING (true);

CREATE POLICY "Teachers can view attempts for their courses" ON exam_attempts 
  FOR SELECT USING (EXISTS (
    SELECT 1 FROM exams ex 
    JOIN courses c ON c.id = ex.course_id 
    WHERE ex.id = exam_attempts.exam_id AND c.teacher_id = auth.uid()
  ));

-- Answers policies
CREATE POLICY "Students can manage their own answers" ON answers 
  FOR ALL USING (EXISTS (
    SELECT 1 FROM exam_attempts ea 
    WHERE ea.id = answers.attempt_id
  ));

CREATE POLICY "Teachers can view answers for their courses" ON answers 
  FOR SELECT USING (EXISTS (
    SELECT 1 FROM exam_attempts ea 
    JOIN exams ex ON ex.id = ea.exam_id 
    JOIN courses c ON c.id = ex.course_id 
    WHERE ea.id = answers.attempt_id AND c.teacher_id = auth.uid()
  ));
