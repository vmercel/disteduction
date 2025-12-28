import { create } from 'zustand';
import {
  createExam,
  getExamById,
  getCourseExams,
  updateExam,
  publishExam,
  deleteExam,
  getExamQuestions,
  createQuestion,
  updateQuestion,
  deleteQuestion,
  getStudentExams,
  startExamAttempt,
  getStudentAttempt,
  submitExamAttempt,
  saveAnswer,
} from '../services/exam.service';

export interface Exam {
  id: string;
  course_id: string;
  material_id?: string;
  title: string;
  status: 'draft' | 'published' | 'closed';
  time_limit_minutes: number;
  start_datetime: string;
  end_datetime: string;
  settings: {
    shuffle_questions?: boolean;
    shuffle_options?: boolean;
    allow_retakes?: boolean;
    max_attempts?: number;
    show_correct_answers?: boolean;
  };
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

export interface ExamAttempt {
  id: string;
  student_id: string;
  exam_id: string;
  started_at: string;
  submitted_at?: string;
  status: 'in_progress' | 'submitted' | 'graded';
  total_score?: number;
  max_score?: number;
  percentage?: number;
}

interface ExamState {
  // State
  exams: Exam[];
  selectedExam: Exam | null;
  questions: Question[];
  currentAttempt: ExamAttempt | null;
  loading: boolean;
  error: string | null;

  // Teacher Actions
  fetchCourseExams: (courseId: string) => Promise<void>;
  fetchExamById: (examId: string) => Promise<void>;
  fetchQuestions: (examId: string) => Promise<void>;
  addExam: (examData: Partial<Exam>) => Promise<Exam>;
  editExam: (examId: string, updates: Partial<Exam>) => Promise<void>;
  publishExamById: (examId: string) => Promise<void>;
  removeExam: (examId: string) => Promise<void>;
  addQuestion: (questionData: Partial<Question>) => Promise<void>;
  editQuestion: (questionId: string, updates: Partial<Question>) => Promise<void>;
  removeQuestion: (questionId: string) => Promise<void>;

  // Student Actions
  fetchStudentExams: (studentId: string) => Promise<void>;
  startExam: (studentId: string, examId: string) => Promise<void>;
  fetchCurrentAttempt: (studentId: string, examId: string) => Promise<void>;
  saveStudentAnswer: (attemptId: string, questionId: string, response: any) => Promise<void>;
  submitExam: (attemptId: string) => Promise<void>;

  // Utility
  setSelectedExam: (exam: Exam | null) => void;
  clearError: () => void;
}

export const useExamStore = create<ExamState>((set, get) => ({
  // Initial state
  exams: [],
  selectedExam: null,
  questions: [],
  currentAttempt: null,
  loading: false,
  error: null,

  // Teacher: Fetch all exams for a course
  fetchCourseExams: async (courseId: string) => {
    set({ loading: true, error: null });
    try {
      const exams = await getCourseExams(courseId);
      set({ exams, loading: false });
    } catch (error: any) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  // Fetch exam by ID
  fetchExamById: async (examId: string) => {
    set({ loading: true, error: null });
    try {
      const exam = await getExamById(examId);
      set({ selectedExam: exam, loading: false });
    } catch (error: any) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  // Fetch questions for an exam
  fetchQuestions: async (examId: string) => {
    set({ loading: true, error: null });
    try {
      const questions = await getExamQuestions(examId);
      set({ questions, loading: false });
    } catch (error: any) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  // Add new exam
  addExam: async (examData: Partial<Exam>) => {
    set({ loading: true, error: null });
    try {
      const newExam = await createExam(examData);
      set((state) => ({
        exams: [...state.exams, newExam],
        selectedExam: newExam,
        loading: false,
      }));
      return newExam;
    } catch (error: any) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  // Update exam
  editExam: async (examId: string, updates: Partial<Exam>) => {
    set({ loading: true, error: null });
    try {
      const updatedExam = await updateExam(examId, updates);
      set((state) => ({
        exams: state.exams.map((e) => (e.id === examId ? updatedExam : e)),
        selectedExam: state.selectedExam?.id === examId ? updatedExam : state.selectedExam,
        loading: false,
      }));
    } catch (error: any) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  // Publish exam
  publishExamById: async (examId: string) => {
    set({ loading: true, error: null });
    try {
      await publishExam(examId);
      // Refresh exam data
      const updatedExam = await getExamById(examId);
      set((state) => ({
        exams: state.exams.map((e) => (e.id === examId ? updatedExam : e)),
        selectedExam: state.selectedExam?.id === examId ? updatedExam : state.selectedExam,
        loading: false,
      }));
    } catch (error: any) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  // Delete exam
  removeExam: async (examId: string) => {
    set({ loading: true, error: null });
    try {
      await deleteExam(examId);
      set((state) => ({
        exams: state.exams.filter((e) => e.id !== examId),
        selectedExam: state.selectedExam?.id === examId ? null : state.selectedExam,
        loading: false,
      }));
    } catch (error: any) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  // Add question
  addQuestion: async (questionData: Partial<Question>) => {
    set({ loading: true, error: null });
    try {
      const newQuestion = await createQuestion(questionData);
      set((state) => ({
        questions: [...state.questions, newQuestion],
        loading: false,
      }));
    } catch (error: any) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  // Update question
  editQuestion: async (questionId: string, updates: Partial<Question>) => {
    set({ loading: true, error: null });
    try {
      const updatedQuestion = await updateQuestion(questionId, updates);
      set((state) => ({
        questions: state.questions.map((q) => (q.id === questionId ? updatedQuestion : q)),
        loading: false,
      }));
    } catch (error: any) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  // Delete question
  removeQuestion: async (questionId: string) => {
    set({ loading: true, error: null });
    try {
      await deleteQuestion(questionId);
      set((state) => ({
        questions: state.questions.filter((q) => q.id !== questionId),
        loading: false,
      }));
    } catch (error: any) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  // Student: Fetch available exams
  fetchStudentExams: async (studentId: string) => {
    set({ loading: true, error: null });
    try {
      const exams = await getStudentExams(studentId);
      set({ exams, loading: false });
    } catch (error: any) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  // Student: Start exam attempt
  startExam: async (studentId: string, examId: string) => {
    set({ loading: true, error: null });
    try {
      const attempt = await startExamAttempt(studentId, examId);
      set({ currentAttempt: attempt, loading: false });
    } catch (error: any) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  // Student: Fetch current attempt
  fetchCurrentAttempt: async (studentId: string, examId: string) => {
    set({ loading: true, error: null });
    try {
      const attempt = await getStudentAttempt(studentId, examId);
      set({ currentAttempt: attempt, loading: false });
    } catch (error: any) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  // Student: Save answer
  saveStudentAnswer: async (attemptId: string, questionId: string, response: any) => {
    try {
      await saveAnswer(attemptId, questionId, response);
    } catch (error: any) {
      console.error('Failed to save answer:', error);
      // Don't set error state to avoid disrupting exam flow
    }
  },

  // Student: Submit exam
  submitExam: async (attemptId: string) => {
    set({ loading: true, error: null });
    try {
      await submitExamAttempt(attemptId);
      set({ currentAttempt: null, loading: false });
    } catch (error: any) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  // Set selected exam
  setSelectedExam: (exam) => set({ selectedExam: exam }),

  // Clear error
  clearError: () => set({ error: null }),
}));
