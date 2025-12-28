import { create } from 'zustand';
import {
  createCourse,
  getTeacherCourses,
  getCourseById,
  updateCourse,
  deleteCourse,
  getCourseStats,
} from '../services/course.service';

export interface Course {
  id: string;
  teacher_id: string;
  name: string;
  code: string;
  description?: string;
  academic_year: string;
  created_at: string;
}

export interface CourseStats {
  studentCount: number;
  examCount: number;
  materialCount: number;
}

interface CourseState {
  // State
  courses: Course[];
  selectedCourse: Course | null;
  courseStats: Record<string, CourseStats>;
  loading: boolean;
  error: string | null;

  // Actions
  fetchCourses: (teacherId: string) => Promise<void>;
  fetchCourseById: (courseId: string) => Promise<void>;
  fetchCourseStats: (courseId: string) => Promise<void>;
  addCourse: (teacherId: string, courseData: Partial<Course>) => Promise<void>;
  editCourse: (courseId: string, updates: Partial<Course>) => Promise<void>;
  removeCourse: (courseId: string) => Promise<void>;
  setSelectedCourse: (course: Course | null) => void;
  clearError: () => void;
}

export const useCourseStore = create<CourseState>((set, get) => ({
  // Initial state
  courses: [],
  selectedCourse: null,
  courseStats: {},
  loading: false,
  error: null,

  // Fetch all courses for a teacher
  fetchCourses: async (teacherId: string) => {
    set({ loading: true, error: null });
    try {
      const courses = await getTeacherCourses(teacherId);
      set({ courses, loading: false });
    } catch (error: any) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  // Fetch single course by ID
  fetchCourseById: async (courseId: string) => {
    set({ loading: true, error: null });
    try {
      const course = await getCourseById(courseId);
      set({ selectedCourse: course, loading: false });
    } catch (error: any) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  // Fetch course statistics
  fetchCourseStats: async (courseId: string) => {
    try {
      const stats = await getCourseStats(courseId);
      set((state) => ({
        courseStats: { ...state.courseStats, [courseId]: stats },
      }));
    } catch (error: any) {
      console.error('Failed to fetch course stats:', error);
    }
  },

  // Add new course
  addCourse: async (teacherId: string, courseData: Partial<Course>) => {
    set({ loading: true, error: null });
    try {
      const newCourse = await createCourse(teacherId, courseData);
      set((state) => ({
        courses: [...state.courses, newCourse],
        loading: false,
      }));
    } catch (error: any) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  // Update existing course
  editCourse: async (courseId: string, updates: Partial<Course>) => {
    set({ loading: true, error: null });
    try {
      const updatedCourse = await updateCourse(courseId, updates);
      set((state) => ({
        courses: state.courses.map((c) => (c.id === courseId ? updatedCourse : c)),
        selectedCourse: state.selectedCourse?.id === courseId ? updatedCourse : state.selectedCourse,
        loading: false,
      }));
    } catch (error: any) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  // Delete course
  removeCourse: async (courseId: string) => {
    set({ loading: true, error: null });
    try {
      await deleteCourse(courseId);
      set((state) => ({
        courses: state.courses.filter((c) => c.id !== courseId),
        selectedCourse: state.selectedCourse?.id === courseId ? null : state.selectedCourse,
        loading: false,
      }));
    } catch (error: any) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  // Set selected course
  setSelectedCourse: (course) => set({ selectedCourse: course }),

  // Clear error
  clearError: () => set({ error: null }),
}));
