import { Router, Request, Response } from 'express';
import { createClient } from '@supabase/supabase-js';
import crypto from 'crypto';

const router = Router();

const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY || '';

let supabase: any = null;

if (supabaseUrl && supabaseServiceKey && !supabaseServiceKey.includes('PLACEHOLDER')) {
  supabase = createClient(supabaseUrl, supabaseServiceKey);
}

// Get student's exam results
router.get('/students/:studentId/results', async (req: Request, res: Response) => {
  try {
    if (!supabase) {
      return res.status(503).json({
        success: false,
        error: 'Database not configured',
      });
    }

    const { studentId } = req.params;

    // Get completed exam attempts with results
    const { data: attempts, error: attemptsError } = await supabase
      .from('exam_attempts')
      .select(`
        id,
        exam_id,
        submitted_at,
        graded_at,
        score,
        max_score,
        percentage,
        needs_review,
        exams (
          id,
          title,
          course_id,
          courses (
            title
          )
        )
      `)
      .eq('student_id', studentId)
      .eq('status', 'completed')
      .not('score', 'is', null)
      .order('submitted_at', { ascending: false });

    if (attemptsError) throw attemptsError;

    // Format results
    const results = attempts?.map((attempt: any) => ({
      exam_id: attempt.exam_id,
      exam_title: attempt.exams?.title || 'Unknown Exam',
      course_name: attempt.exams?.courses?.title || 'Unknown Course',
      attempt_id: attempt.id,
      submitted_at: attempt.submitted_at,
      graded_at: attempt.graded_at,
      score: attempt.score || 0,
      max_score: attempt.max_score || 0,
      percentage: attempt.percentage || 0,
      needs_review: attempt.needs_review || false,
    })) || [];

    res.json({ success: true, data: results });
  } catch (error: any) {
    console.error('Error fetching student results:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch results',
      details: error.message,
    });
  }
});

// List exams for a student
router.get('/students/:studentId/exams', async (req: Request, res: Response) => {
  try {
    if (!supabase) {
      return res.status(503).json({
        success: false,
        error: 'Database not configured',
      });
    }

    const { studentId } = req.params;

    // Get student's enrolled courses
    const { data: enrollments, error: enrollError } = await supabase
      .from('course_enrollments')
      .select('course_id')
      .eq('student_id', studentId);

    if (enrollError) throw enrollError;

    if (!enrollments || enrollments.length === 0) {
      return res.json({ success: true, data: [] });
    }

    const courseIds = enrollments.map((e: any) => e.course_id);

    // Get published exams for these courses
    const { data: exams, error: examsError } = await supabase
      .from('exams')
      .select(`
        *,
        courses (
          title
        )
      `)
      .in('course_id', courseIds)
      .eq('published', true)
      .order('start_date', { ascending: true });

    if (examsError) throw examsError;

    // Get student's attempts for these exams
    const examIds = exams?.map((e: any) => e.id) || [];
    const { data: attempts } = await supabase
      .from('exam_attempts')
      .select('exam_id, status')
      .eq('student_id', studentId)
      .in('exam_id', examIds);

    // Calculate status for each exam
    const now = new Date();
    const enrichedExams = exams?.map((exam: any) => {
      const examAttempts = attempts?.filter((a: any) => a.exam_id === exam.id) || [];
      const attemptsTaken = examAttempts.length;
      const hasInProgress = examAttempts.some((a: any) => a.status === 'in_progress');
      const hasCompleted = examAttempts.some((a: any) => a.status === 'completed');

      const startDate = new Date(exam.start_date);
      const endDate = new Date(exam.end_date);

      let status = 'upcoming';
      if (now < startDate) {
        status = 'upcoming';
      } else if (now > endDate) {
        status = 'expired';
      } else if (hasCompleted) {
        status = 'completed';
      } else if (hasInProgress) {
        status = 'in_progress';
      } else {
        status = 'available';
      }

      return {
        id: exam.id,
        title: exam.title,
        course_id: exam.course_id,
        course_name: exam.courses?.title || 'Unknown Course',
        duration_minutes: exam.duration_minutes,
        total_points: exam.total_points || 0,
        question_count: exam.question_count || 0,
        start_date: exam.start_date,
        end_date: exam.end_date,
        allow_retakes: exam.allow_retakes || false,
        max_attempts: exam.max_attempts || 1,
        attempts_taken: attemptsTaken,
        status,
      };
    });

    res.json({ success: true, data: enrichedExams });
  } catch (error: any) {
    console.error('Error fetching student exams:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch exams',
      details: error.message,
    });
  }
});

// Start an exam attempt
router.post('/exams/:examId/start', async (req: Request, res: Response) => {
  try {
    if (!supabase) {
      return res.status(503).json({
        success: false,
        error: 'Database not configured',
      });
    }

    const { examId } = req.params;
    const { studentId } = req.body;

    // Verify exam exists and is available
    const { data: exam, error: examError } = await supabase
      .from('exams')
      .select('*')
      .eq('id', examId)
      .eq('published', true)
      .single();

    if (examError || !exam) {
      return res.status(404).json({
        success: false,
        error: 'Exam not found or not published',
      });
    }

    // Check if exam is within time window
    const now = new Date();
    const startDate = new Date(exam.start_date);
    const endDate = new Date(exam.end_date);

    if (now < startDate) {
      return res.status(400).json({
        success: false,
        error: 'Exam has not started yet',
      });
    }

    if (now > endDate) {
      return res.status(400).json({
        success: false,
        error: 'Exam deadline has passed',
      });
    }

    // Check for existing attempts
    const { data: existingAttempts } = await supabase
      .from('exam_attempts')
      .select('*')
      .eq('exam_id', examId)
      .eq('student_id', studentId);

    const attemptCount = existingAttempts?.length || 0;
    const hasInProgress = existingAttempts?.some((a: any) => a.status === 'in_progress');

    if (hasInProgress) {
      // Resume existing attempt
      const inProgressAttempt = existingAttempts?.find((a: any) => a.status === 'in_progress');
      return res.json({
        success: true,
        data: {
          attempt_id: inProgressAttempt.id,
          resumed: true,
        },
      });
    }

    if (attemptCount >= (exam.max_attempts || 1)) {
      return res.status(400).json({
        success: false,
        error: 'Maximum attempts reached',
      });
    }

    // Create new attempt
    const { data: attempt, error: attemptError } = await supabase
      .from('exam_attempts')
      .insert({
        exam_id: examId,
        student_id: studentId,
        started_at: new Date().toISOString(),
        status: 'in_progress',
        answers: {},
      })
      .select()
      .single();

    if (attemptError) throw attemptError;

    res.json({
      success: true,
      data: {
        attempt_id: attempt.id,
        resumed: false,
      },
    });
  } catch (error: any) {
    console.error('Error starting exam:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to start exam',
      details: error.message,
    });
  }
});

// Get exam session (questions and current answers)
router.get('/exams/:examId/attempts/:attemptId', async (req: Request, res: Response) => {
  try {
    if (!supabase) {
      return res.status(503).json({
        success: false,
        error: 'Database not configured',
      });
    }

    const { examId, attemptId } = req.params;

    // Get attempt
    const { data: attempt, error: attemptError } = await supabase
      .from('exam_attempts')
      .select('*')
      .eq('id', attemptId)
      .eq('exam_id', examId)
      .single();

    if (attemptError || !attempt) {
      return res.status(404).json({
        success: false,
        error: 'Exam attempt not found',
      });
    }

    // Get exam details
    const { data: exam, error: examError } = await supabase
      .from('exams')
      .select('*')
      .eq('id', examId)
      .single();

    if (examError || !exam) throw examError;

    // Get questions
    const { data: questions, error: questionsError } = await supabase
      .from('exam_questions')
      .select(`
        *,
        question_options (*)
      `)
      .eq('exam_id', examId)
      .order('order_index', { ascending: true });

    if (questionsError) throw questionsError;

    // Format questions
    const formattedQuestions = questions?.map((q: any) => ({
      id: q.id,
      type: q.question_type,
      question_text: q.question_text,
      points: q.points,
      order_index: q.order_index,
      options: q.question_options?.map((opt: any) => ({
        id: opt.id,
        text: opt.option_text,
      })),
    }));

    res.json({
      success: true,
      data: {
        id: attempt.id,
        exam_id: examId,
        exam_title: exam.title,
        duration_minutes: exam.duration_minutes,
        started_at: attempt.started_at,
        questions: formattedQuestions,
        answers: attempt.answers || {},
      },
    });
  } catch (error: any) {
    console.error('Error fetching exam session:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch exam session',
      details: error.message,
    });
  }
});

// Save answers (auto-save)
router.put('/exams/:examId/attempts/:attemptId/answers', async (req: Request, res: Response) => {
  try {
    if (!supabase) {
      return res.status(503).json({
        success: false,
        error: 'Database not configured',
      });
    }

    const { examId, attemptId } = req.params;
    const { answers } = req.body;

    // Update attempt with new answers
    const { data, error } = await supabase
      .from('exam_attempts')
      .update({
        answers,
        last_saved_at: new Date().toISOString(),
      })
      .eq('id', attemptId)
      .eq('exam_id', examId)
      .select()
      .single();

    if (error) throw error;

    res.json({ success: true, data });
  } catch (error: any) {
    console.error('Error saving answers:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to save answers',
      details: error.message,
    });
  }
});

// Get review data
router.get('/exams/:examId/attempts/:attemptId/review', async (req: Request, res: Response) => {
  try {
    if (!supabase) {
      return res.status(503).json({
        success: false,
        error: 'Database not configured',
      });
    }

    const { examId, attemptId } = req.params;

    // Get attempt
    const { data: attempt, error: attemptError } = await supabase
      .from('exam_attempts')
      .select('*')
      .eq('id', attemptId)
      .eq('exam_id', examId)
      .single();

    if (attemptError || !attempt) {
      return res.status(404).json({
        success: false,
        error: 'Exam attempt not found',
      });
    }

    // Get exam
    const { data: exam, error: examError } = await supabase
      .from('exams')
      .select('*')
      .eq('id', examId)
      .single();

    if (examError || !exam) throw examError;

    // Get questions
    const { data: questions, error: questionsError } = await supabase
      .from('exam_questions')
      .select(`
        *,
        question_options (*)
      `)
      .eq('exam_id', examId)
      .order('order_index', { ascending: true });

    if (questionsError) throw questionsError;

    // Format questions
    const formattedQuestions = questions?.map((q: any) => ({
      id: q.id,
      type: q.question_type,
      question_text: q.question_text,
      points: q.points,
      order_index: q.order_index,
      options: q.question_options?.map((opt: any) => ({
        id: opt.id,
        text: opt.option_text,
      })),
    }));

    res.json({
      success: true,
      data: {
        exam_title: exam.title,
        total_questions: formattedQuestions?.length || 0,
        total_points: exam.total_points || 0,
        questions: formattedQuestions,
        answers: attempt.answers || {},
      },
    });
  } catch (error: any) {
    console.error('Error fetching review data:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch review data',
      details: error.message,
    });
  }
});

// Submit exam
router.post('/exams/:examId/attempts/:attemptId/submit', async (req: Request, res: Response) => {
  try {
    if (!supabase) {
      return res.status(503).json({
        success: false,
        error: 'Database not configured',
      });
    }

    const { examId, attemptId } = req.params;

    // Get attempt
    const { data: attempt, error: attemptError } = await supabase
      .from('exam_attempts')
      .select('*')
      .eq('id', attemptId)
      .eq('exam_id', examId)
      .single();

    if (attemptError || !attempt) {
      return res.status(404).json({
        success: false,
        error: 'Exam attempt not found',
      });
    }

    if (attempt.status === 'completed') {
      return res.status(400).json({
        success: false,
        error: 'Exam already submitted',
      });
    }

    // Update attempt status
    const { data, error } = await supabase
      .from('exam_attempts')
      .update({
        status: 'completed',
        submitted_at: new Date().toISOString(),
      })
      .eq('id', attemptId)
      .select()
      .single();

    if (error) throw error;

    // Trigger grading asynchronously
    // Import grading service at top of file
    const { gradeExamAttempt } = require('../services/grading.service');

    // Grade exam in background (don't wait for it)
    gradeExamAttempt(attemptId)
      .then((result: any) => {
        if (result) {
          console.log(`Exam ${attemptId} graded successfully: ${result.total_score}/${result.max_score}`);
        } else {
          console.error(`Failed to grade exam ${attemptId}`);
        }
      })
      .catch((error: any) => {
        console.error('Error in background grading:', error);
      });

    res.json({
      success: true,
      data: {
        attempt_id: attemptId,
        status: 'completed',
        message: 'Exam submitted successfully. Results will be available soon.',
      },
    });
  } catch (error: any) {
    console.error('Error submitting exam:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to submit exam',
      details: error.message,
    });
  }
});

// Get exam results
router.get('/exams/:examId/attempts/:attemptId/results', async (req: Request, res: Response) => {
  try {
    if (!supabase) {
      return res.status(503).json({
        success: false,
        error: 'Database not configured',
      });
    }

    const { examId, attemptId } = req.params;

    // Get attempt with grading results
    const { data: attempt, error: attemptError } = await supabase
      .from('exam_attempts')
      .select('*')
      .eq('id', attemptId)
      .eq('exam_id', examId)
      .single();

    if (attemptError || !attempt) {
      return res.status(404).json({
        success: false,
        error: 'Exam attempt not found',
      });
    }

    // Get exam details
    const { data: exam, error: examError } = await supabase
      .from('exams')
      .select('title, show_correct_answers, show_results_immediately')
      .eq('id', examId)
      .single();

    if (examError) throw examError;

    // Get questions for detailed results
    const { data: questions, error: questionsError } = await supabase
      .from('exam_questions')
      .select(`
        *,
        question_options (*)
      `)
      .eq('exam_id', examId)
      .order('order_index', { ascending: true });

    if (questionsError) throw questionsError;

    // Format results
    const detailedResults = (questions || []).map((question: any, index: number) => {
      const gradingResult = attempt.grading_results?.find(
        (r: any) => r.question_id === question.id
      );

      const result: any = {
        question_number: index + 1,
        question_text: question.question_text,
        question_type: question.question_type,
        points: question.points,
        student_answer: attempt.answers?.[question.id] || null,
        points_earned: gradingResult?.points_earned || 0,
        feedback: gradingResult?.feedback || '',
      };

      // Only show correct answers if exam settings allow it
      if (exam.show_correct_answers) {
        if (question.question_type === 'multiple_choice') {
          const correctOption = question.question_options?.find((opt: any) => opt.is_correct);
          result.correct_answer = correctOption?.option_text || null;
          result.options = question.question_options?.map((opt: any) => ({
            id: opt.id,
            text: opt.option_text,
            is_correct: opt.is_correct,
          }));
        } else if (question.question_type === 'fill_blank') {
          result.correct_answer = question.correct_answer;
        } else if (question.question_type === 'open_ended') {
          result.model_answer = question.model_answer;
        }
      }

      return result;
    });

    res.json({
      success: true,
      data: {
        exam_title: exam.title,
        attempt_id: attemptId,
        status: attempt.status,
        submitted_at: attempt.submitted_at,
        graded_at: attempt.graded_at,
        score: attempt.score || 0,
        max_score: attempt.max_score || 0,
        percentage: attempt.percentage || 0,
        needs_review: attempt.needs_review || false,
        show_correct_answers: exam.show_correct_answers,
        questions: detailedResults,
      },
    });
  } catch (error: any) {
    console.error('Error fetching exam results:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch exam results',
      details: error.message,
    });
  }
});

// Manual regrade endpoint (for teachers)
router.post('/exams/:examId/attempts/:attemptId/regrade', async (req: Request, res: Response) => {
  try {
    const { attemptId } = req.params;
    const { question_id, manual_score, manual_feedback } = req.body;

    const { regradeQuestion } = require('../services/grading.service');

    const success = await regradeQuestion(
      attemptId,
      question_id,
      manual_score,
      manual_feedback
    );

    if (success) {
      res.json({
        success: true,
        message: 'Question regraded successfully',
      });
    } else {
      res.status(500).json({
        success: false,
        error: 'Failed to regrade question',
      });
    }
  } catch (error: any) {
    console.error('Error regrading question:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to regrade question',
      details: error.message,
    });
  }
});

// Trigger manual grading for an attempt
router.post('/exams/:examId/attempts/:attemptId/grade', async (req: Request, res: Response) => {
  try {
    const { attemptId } = req.params;

    const { gradeExamAttempt } = require('../services/grading.service');

    const result = await gradeExamAttempt(attemptId);

    if (result) {
      res.json({
        success: true,
        data: result,
      });
    } else {
      res.status(500).json({
        success: false,
        error: 'Failed to grade exam',
      });
    }
  } catch (error: any) {
    console.error('Error grading exam:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to grade exam',
      details: error.message,
    });
  }
});

export default router;
