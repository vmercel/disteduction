export type UserRole = 'teacher' | 'student';

export interface TeacherUser {
  id: string;
  email?: string;
  role: 'teacher';
  name: string;
}

export interface StudentUser {
  id: string;
  role: 'student';
  name: string;
  student_number: string;
  phone: string;
  email?: string | null;
}

export type AppUser = TeacherUser | StudentUser;

