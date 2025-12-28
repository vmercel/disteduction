import { Router, Request, Response } from 'express';
import multer from 'multer';
import { createClient } from '@supabase/supabase-js';
import { generatePIN, hashPIN, enrollStudent, bulkEnrollStudents } from '../services/student.service';
import { sendPINSMS } from '../services/sms.service';
import { logger } from '../utils/logger';

const router = Router();

const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY || '';
const supabase = createClient(supabaseUrl, supabaseServiceKey);

// Configure multer for CSV upload
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit for CSV
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'text/csv' || file.originalname.endsWith('.csv')) {
      cb(null, true);
    } else {
      cb(new Error('Only CSV files are allowed'));
    }
  },
});

// Enroll single student
router.post('/enroll', async (req: Request, res: Response) => {
  try {
    const { courseId, studentNumber, name, phone, email } = req.body;

    if (!courseId || !studentNumber || !name || !phone) {
      return res.status(400).json({
        success: false,
        error: 'courseId, studentNumber, name, and phone are required',
      });
    }

    // Get course details for SMS
    const { data: course } = await supabase
      .from('courses')
      .select('name')
      .eq('id', courseId)
      .single();

    const result = await enrollStudent(courseId, studentNumber, name, phone, email);

    // Send PIN via SMS
    if (result.pin) {
      await sendPINSMS(name, phone, course?.name || 'Course', result.pin);
    }

    res.status(201).json({
      success: true,
      data: {
        student: result.student,
        pinSent: !!result.pin,
      },
    });
  } catch (error: any) {
    logger.error('Student enrollment error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to enroll student',
    });
  }
});

// Bulk enroll students from CSV
router.post('/bulk-enroll', upload.single('file'), async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No CSV file uploaded',
      });
    }

    const { courseId } = req.body;

    if (!courseId) {
      return res.status(400).json({
        success: false,
        error: 'courseId is required',
      });
    }

    // Parse CSV
    const csvData = req.file.buffer.toString('utf-8');
    const lines = csvData.split('\n').filter((line) => line.trim());

    if (lines.length < 2) {
      return res.status(400).json({
        success: false,
        error: 'CSV file is empty or invalid',
      });
    }

    // Parse header
    const header = lines[0].toLowerCase().split(',').map((h) => h.trim());
    const studentNumberIndex = header.indexOf('student_number');
    const nameIndex = header.indexOf('name');
    const phoneIndex = header.indexOf('phone');
    const emailIndex = header.indexOf('email');

    if (studentNumberIndex === -1 || nameIndex === -1 || phoneIndex === -1) {
      return res.status(400).json({
        success: false,
        error: 'CSV must have columns: student_number, name, phone (email is optional)',
      });
    }

    // Parse students
    const students = lines.slice(1).map((line) => {
      const values = line.split(',').map((v) => v.trim());
      return {
        student_number: values[studentNumberIndex],
        name: values[nameIndex],
        phone: values[phoneIndex],
        email: emailIndex !== -1 ? values[emailIndex] : undefined,
      };
    });

    // Get course details
    const { data: course } = await supabase
      .from('courses')
      .select('name')
      .eq('id', courseId)
      .single();

    const courseName = course?.name || 'Course';

    // Bulk enroll
    const result = await bulkEnrollStudents(courseId, students);

    res.status(201).json({
      success: true,
      data: {
        totalProcessed: students.length,
        successful: result.success,
        failed: result.errors.length,
        errors: result.errors,
      },
    });
  } catch (error: any) {
    logger.error('Bulk enrollment error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to process bulk enrollment',
    });
  }
});

// Get students for a course
router.get('/course/:courseId', async (req: Request, res: Response) => {
  try {
    const { courseId } = req.params;

    const { data: enrollments, error } = await supabase
      .from('enrollments')
      .select(`
        id,
        enrolled_at,
        students (
          id,
          student_number,
          name,
          phone,
          email,
          pin_expiry,
          status,
          created_at
        )
      `)
      .eq('course_id', courseId)
      .order('enrolled_at', { ascending: false });

    if (error) throw error;

    res.json({
      success: true,
      data: enrollments || [],
    });
  } catch (error: any) {
    logger.error('Fetch course students error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to fetch students',
    });
  }
});

// Regenerate PIN for a student
router.post('/:studentId/regenerate-pin', async (req: Request, res: Response) => {
  try {
    const { studentId } = req.params;
    const { courseId } = req.body;

    if (!courseId) {
      return res.status(400).json({
        success: false,
        error: 'courseId is required',
      });
    }

    // Get student details
    const { data: student, error: studentError } = await supabase
      .from('students')
      .select('*')
      .eq('id', studentId)
      .single();

    if (studentError || !student) {
      return res.status(404).json({
        success: false,
        error: 'Student not found',
      });
    }

    // Generate new PIN
    const newPin = generatePIN();
    const pinHash = await hashPIN(newPin);
    const pinExpiry = new Date();
    pinExpiry.setDate(pinExpiry.getDate() + 30);

    // Update student
    const { error: updateError } = await supabase
      .from('students')
      .update({
        pin_hash: pinHash,
        pin_expiry: pinExpiry.toISOString(),
      })
      .eq('id', studentId);

    if (updateError) throw updateError;

    // Get course name
    const { data: course } = await supabase
      .from('courses')
      .select('name')
      .eq('id', courseId)
      .single();

    // Send new PIN via SMS
    await sendPINSMS(student.name, student.phone, course?.name || 'Course', newPin);

    logger.info(`PIN regenerated for student ${studentId}`);

    res.json({
      success: true,
      message: 'PIN regenerated and sent via SMS',
    });
  } catch (error: any) {
    logger.error('Regenerate PIN error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to regenerate PIN',
    });
  }
});

// Remove student from course
router.delete('/course/:courseId/student/:studentId', async (req: Request, res: Response) => {
  try {
    const { courseId, studentId } = req.params;

    const { error } = await supabase
      .from('enrollments')
      .delete()
      .eq('course_id', courseId)
      .eq('student_id', studentId);

    if (error) throw error;

    res.json({
      success: true,
      message: 'Student removed from course',
    });
  } catch (error: any) {
    logger.error('Remove student error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to remove student',
    });
  }
});

export default router;
