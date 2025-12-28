import { Routes, Route, Navigate } from 'react-router-dom';
import { LandingPage } from '../pages/landing/LandingPage';
import { AuthLayout } from '../pages/auth/AuthLayout';
import { RoleSelectPage } from '../pages/auth/RoleSelectPage';
import { TeacherLoginPage } from '../pages/auth/TeacherLoginPage';
import { TeacherRegisterPage } from '../pages/auth/TeacherRegisterPage';
import { StudentLoginPage } from '../pages/auth/StudentLoginPage';
import { TeacherLayout } from '../pages/teacher/TeacherLayout';
import { TeacherDashboardPage } from '../pages/teacher/TeacherDashboardPage';
import { TeacherCoursesPage } from '../pages/teacher/TeacherCoursesPage';
import { TeacherCourseDetailPage } from '../pages/teacher/TeacherCourseDetailPage';
import { TeacherExamCreatePage } from '../pages/teacher/TeacherExamCreatePage';
import { TeacherProfilePage } from '../pages/teacher/TeacherProfilePage';
import { StudentLayout } from '../pages/student/StudentLayout';
import { StudentDashboardPage } from '../pages/student/StudentDashboardPage';
import { StudentExamsPage } from '../pages/student/StudentExamsPage';
import { StudentResultsPage } from '../pages/student/StudentResultsPage';
import { StudentProfilePage } from '../pages/student/StudentProfilePage';
import { RequireAuth } from '../modules/auth/RequireAuth';
import { SettingsLayout } from '../pages/settings/SettingsLayout';
import { SettingsEditProfilePage } from '../pages/settings/SettingsEditProfilePage';
import { SettingsChangePasswordPage } from '../pages/settings/SettingsChangePasswordPage';
import { SettingsNotificationsPage } from '../pages/settings/SettingsNotificationsPage';
import { SettingsHelpPage } from '../pages/settings/SettingsHelpPage';
import { SettingsTermsPage } from '../pages/settings/SettingsTermsPage';
import { ExamInstructionsPage } from '../pages/exam/ExamInstructionsPage';
import { ExamSessionPage } from '../pages/exam/ExamSessionPage';
import { ExamReviewPage } from '../pages/exam/ExamReviewPage';
import { ExamResultsPage } from '../pages/exam/ExamResultsPage';

export function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />

      <Route path="/auth" element={<AuthLayout />}>
        <Route index element={<Navigate to="/auth/role" replace />} />
        <Route path="role" element={<RoleSelectPage />} />
        <Route path="teacher/login" element={<TeacherLoginPage />} />
        <Route path="teacher/register" element={<TeacherRegisterPage />} />
        <Route path="student/login" element={<StudentLoginPage />} />
      </Route>

      <Route
        path="/teacher"
        element={
          <RequireAuth role="teacher">
            <TeacherLayout />
          </RequireAuth>
        }
      >
        <Route index element={<TeacherDashboardPage />} />
        <Route path="courses" element={<TeacherCoursesPage />} />
        <Route path="course/:courseId" element={<TeacherCourseDetailPage />} />
        <Route path="exam/create" element={<TeacherExamCreatePage />} />
        <Route path="profile" element={<TeacherProfilePage />} />
      </Route>

      <Route
        path="/student"
        element={
          <RequireAuth role="student">
            <StudentLayout />
          </RequireAuth>
        }
      >
        <Route index element={<StudentDashboardPage />} />
        <Route path="exams" element={<StudentExamsPage />} />
        <Route path="results" element={<StudentResultsPage />} />
        <Route path="profile" element={<StudentProfilePage />} />
      </Route>

      <Route
        path="/settings"
        element={
          <RequireAuth role="teacher">
            <SettingsLayout />
          </RequireAuth>
        }
      >
        <Route path="edit-profile" element={<SettingsEditProfilePage />} />
        <Route path="change-password" element={<SettingsChangePasswordPage />} />
        <Route path="notifications" element={<SettingsNotificationsPage />} />
        <Route path="help" element={<SettingsHelpPage />} />
        <Route path="terms" element={<SettingsTermsPage />} />
      </Route>

      <Route
        path="/exam/:examId"
        element={
          <RequireAuth role="student">
            <StudentLayout />
          </RequireAuth>
        }
      >
        <Route path="instructions" element={<ExamInstructionsPage />} />
        <Route path="session" element={<ExamSessionPage />} />
        <Route path="review" element={<ExamReviewPage />} />
        <Route path="results" element={<ExamResultsPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
