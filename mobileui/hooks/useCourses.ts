import { useState, useEffect } from 'react';
import { createCourse, getTeacherCourses, getCourseById, updateCourse, deleteCourse, Course, CreateCourseData } from '../services/course.service';
import { useAuth } from './useAuth';

export function useCourses() {
  const { user } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCourses = async () => {
    if (!user?.id) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const data = await getTeacherCourses(user.id);
      setCourses(data);
      setError(null);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, [user?.id]);

  const addCourse = async (courseData: CreateCourseData) => {
    if (!user?.id) throw new Error('User not authenticated');
    const newCourse = await createCourse(user.id, courseData);
    setCourses(prev => [newCourse, ...prev]);
    return newCourse;
  };

  const editCourse = async (courseId: string, updates: Partial<CreateCourseData>) => {
    const updated = await updateCourse(courseId, updates);
    setCourses(prev => prev.map(c => c.id === courseId ? updated : c));
    return updated;
  };

  const removeCourse = async (courseId: string) => {
    await deleteCourse(courseId);
    setCourses(prev => prev.filter(c => c.id !== courseId));
  };

  return {
    courses,
    loading,
    error,
    refreshCourses: fetchCourses,
    addCourse,
    editCourse,
    removeCourse,
  };
}

export function useCourse(courseId: string | null) {
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!courseId) {
      setLoading(false);
      return;
    }

    const fetchCourse = async () => {
      try {
        setLoading(true);
        const data = await getCourseById(courseId);
        setCourse(data);
        setError(null);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchCourse();
  }, [courseId]);

  return { course, loading, error };
}
