import { Router } from 'express';
import materialRoutes from './material.routes';
import examRoutes from './exam.routes';
import studentRoutes from './student.routes';
import examAttemptRoutes from './exam-attempt.routes';
import teacherRoutes from './teacher.routes';

const router = Router();

// Import route modules (to be created)
// import authRoutes from './auth.routes';
// import courseRoutes from './course.routes';

// Health check for API
router.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'API is running',
    timestamp: new Date().toISOString(),
  });
});

// API documentation endpoint
router.get('/docs', (req, res) => {
  res.json({
    message: 'Distance Education API Documentation',
    version: '1.0.0',
    endpoints: {
      auth: '/api/v1/auth',
      courses: '/api/v1/courses',
      exams: '/api/v1/exams',
      students: '/api/v1/students',
      materials: '/api/v1/materials',
      exam_attempts: '/api/v1/exam-attempts',
    },
  });
});

// Mount routes
router.use('/materials', materialRoutes);
router.use('/exams', examRoutes);
router.use('/students', studentRoutes);

// Mount exam attempt routes (includes both /students/:studentId/exams and /exams/:examId/attempts/...)
router.use('/', examAttemptRoutes);

// Mount teacher routes (grading and analytics)
router.use('/', teacherRoutes);

// To be uncommented as routes are created
// router.use('/auth', authRoutes);
// router.use('/courses', courseRoutes);

export default router;
