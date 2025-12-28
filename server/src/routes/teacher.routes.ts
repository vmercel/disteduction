import { Router, Request, Response } from 'express';
import { createClient } from '@supabase/supabase-js';

const router = Router();

const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY || '';

let supabase: any = null;

if (supabaseUrl && supabaseServiceKey && !supabaseServiceKey.includes('PLACEHOLDER')) {
  supabase = createClient(supabaseUrl, supabaseServiceKey);
}

// Get submissions for an exam
router.get('/exams/:examId/submissions', async (req: Request, res: Response) => {
  try {
    if (!supabase) {
      return res.status(503).json({
        success: false,
        error: 'Database not configured',
      });
    }

    const { examId } = req.params;

    // Get exam details
    const { data: exam, error: examError } = await supabase
      .from('exams')
      .select('title, total_points, question_count')
      .eq('id', examId)
      .single();

    if (examError || !exam) {
      return res.status(404).json({
        success: false,
        error: 'Exam not found',
      });
    }

    // Get all attempts for this exam
    const { data: attempts, error: attemptsError } = await supabase
      .from('exam_attempts')
      .select(`
        id,
        student_id,
        started_at,
        submitted_at,
        graded_at,
        status,
        score,
        max_score,
        percentage,
        needs_review,
        students (
          id,
          student_number,
          name,
          email
        )
      `)
      .eq('exam_id', examId)
      .order('submitted_at', { ascending: false });

    if (attemptsError) throw attemptsError;

    // Format submissions
    const submissions = attempts?.map((attempt: any) => ({
      id: attempt.id,
      student_id: attempt.student_id,
      student_number: attempt.students?.student_number || 'N/A',
      student_name: attempt.students?.name || 'Unknown Student',
      student_email: attempt.students?.email || null,
      started_at: attempt.started_at,
      submitted_at: attempt.submitted_at,
      graded_at: attempt.graded_at,
      status: attempt.status,
      score: attempt.score,
      max_score: attempt.max_score,
      percentage: attempt.percentage,
      needs_review: attempt.needs_review || false,
    })) || [];

    // Calculate stats
    const completedSubmissions = submissions.filter((s: any) => s.status === 'completed');
    const gradedSubmissions = completedSubmissions.filter((s: any) => s.graded_at);
    const needsReviewCount = completedSubmissions.filter((s: any) => s.needs_review).length;
    const avgScore = gradedSubmissions.length > 0
      ? gradedSubmissions.reduce((sum: number, s: any) => sum + (s.percentage || 0), 0) / gradedSubmissions.length
      : 0;

    res.json({
      success: true,
      data: {
        exam: {
          id: examId,
          title: exam.title,
          total_points: exam.total_points,
          question_count: exam.question_count,
        },
        stats: {
          total_submissions: submissions.length,
          completed: completedSubmissions.length,
          in_progress: submissions.filter((s: any) => s.status === 'in_progress').length,
          graded: gradedSubmissions.length,
          needs_review: needsReviewCount,
          average_score: avgScore,
        },
        submissions,
      },
    });
  } catch (error: any) {
    console.error('Error fetching exam submissions:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch submissions',
      details: error.message,
    });
  }
});

// Get detailed submission for grading
router.get('/submissions/:submissionId/grade', async (req: Request, res: Response) => {
  try {
    if (!supabase) {
      return res.status(503).json({
        success: false,
        error: 'Database not configured',
      });
    }

    const { submissionId } = req.params;

    // Get submission with student info
    const { data: attempt, error: attemptError } = await supabase
      .from('exam_attempts')
      .select(`
        *,
        students (
          id,
          student_number,
          name,
          email
        ),
        exams (
          id,
          title,
          show_correct_answers
        )
      `)
      .eq('id', submissionId)
      .single();

    if (attemptError || !attempt) {
      return res.status(404).json({
        success: false,
        error: 'Submission not found',
      });
    }

    // Get questions with correct answers
    const { data: questions, error: questionsError } = await supabase
      .from('exam_questions')
      .select(`
        *,
        question_options (*)
      `)
      .eq('exam_id', attempt.exam_id)
      .order('order_index', { ascending: true });

    if (questionsError) throw questionsError;

    // Format questions with student answers and grading
    const detailedQuestions = questions?.map((question: any, index: number) => {
      const gradingResult = attempt.grading_results?.find(
        (r: any) => r.question_id === question.id
      );

      const studentAnswer = attempt.answers?.[question.id] || null;

      let correctAnswer = null;
      let options = null;

      if (question.question_type === 'multiple_choice') {
        const correctOption = question.question_options?.find((opt: any) => opt.is_correct);
        correctAnswer = correctOption?.option_text || null;
        options = question.question_options?.map((opt: any) => ({
          id: opt.id,
          text: opt.option_text,
          is_correct: opt.is_correct,
        }));
      } else if (question.question_type === 'fill_blank') {
        correctAnswer = question.correct_answer;
      } else if (question.question_type === 'open_ended') {
        correctAnswer = question.model_answer;
      }

      return {
        question_number: index + 1,
        question_id: question.id,
        question_text: question.question_text,
        question_type: question.question_type,
        points: question.points,
        student_answer: studentAnswer,
        correct_answer: correctAnswer,
        options,
        rubric: question.rubric || [],
        grading: {
          points_earned: gradingResult?.points_earned || 0,
          feedback: gradingResult?.feedback || '',
          confidence: gradingResult?.confidence || 0,
          needs_review: gradingResult?.needs_review || false,
          is_correct: gradingResult?.is_correct || false,
        },
      };
    });

    res.json({
      success: true,
      data: {
        submission: {
          id: attempt.id,
          exam_id: attempt.exam_id,
          exam_title: attempt.exams?.title || 'Unknown Exam',
          student_id: attempt.student_id,
          student_number: attempt.students?.student_number || 'N/A',
          student_name: attempt.students?.name || 'Unknown Student',
          student_email: attempt.students?.email || null,
          started_at: attempt.started_at,
          submitted_at: attempt.submitted_at,
          graded_at: attempt.graded_at,
          status: attempt.status,
          score: attempt.score,
          max_score: attempt.max_score,
          percentage: attempt.percentage,
          needs_review: attempt.needs_review || false,
        },
        questions: detailedQuestions,
      },
    });
  } catch (error: any) {
    console.error('Error fetching submission for grading:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch submission',
      details: error.message,
    });
  }
});

// Get class analytics for a course
router.get('/courses/:courseId/analytics', async (req: Request, res: Response) => {
  try {
    if (!supabase) {
      return res.status(503).json({
        success: false,
        error: 'Database not configured',
      });
    }

    const { courseId } = req.params;

    // Get course info
    const { data: course, error: courseError } = await supabase
      .from('courses')
      .select('id, title')
      .eq('id', courseId)
      .single();

    if (courseError || !course) {
      return res.status(404).json({
        success: false,
        error: 'Course not found',
      });
    }

    // Get exams for this course
    const { data: exams, error: examsError } = await supabase
      .from('exams')
      .select('id, title, total_points')
      .eq('course_id', courseId)
      .eq('published', true);

    if (examsError) throw examsError;

    // Get all attempts for these exams
    const examIds = exams?.map((e: any) => e.id) || [];

    let attempts: any[] = [];
    if (examIds.length > 0) {
      const { data: attemptsData, error: attemptsError } = await supabase
        .from('exam_attempts')
        .select(`
          id,
          exam_id,
          student_id,
          score,
          max_score,
          percentage,
          submitted_at,
          students (
            id,
            student_number,
            name
          )
        `)
        .in('exam_id', examIds)
        .eq('status', 'completed')
        .not('score', 'is', null);

      if (attemptsError) throw attemptsError;
      attempts = attemptsData || [];
    }

    // Calculate exam-level stats
    const examStats = exams?.map((exam: any) => {
      const examAttempts = attempts.filter((a: any) => a.exam_id === exam.id);
      const avgScore = examAttempts.length > 0
        ? examAttempts.reduce((sum: number, a: any) => sum + (a.percentage || 0), 0) / examAttempts.length
        : 0;

      return {
        exam_id: exam.id,
        exam_title: exam.title,
        total_submissions: examAttempts.length,
        average_score: avgScore,
        highest_score: examAttempts.length > 0
          ? Math.max(...examAttempts.map((a: any) => a.percentage || 0))
          : 0,
        lowest_score: examAttempts.length > 0
          ? Math.min(...examAttempts.map((a: any) => a.percentage || 0))
          : 0,
      };
    });

    // Calculate student-level stats
    const studentMap = new Map();
    attempts.forEach((attempt: any) => {
      const studentId = attempt.student_id;
      if (!studentMap.has(studentId)) {
        studentMap.set(studentId, {
          student_id: studentId,
          student_number: attempt.students?.student_number || 'N/A',
          student_name: attempt.students?.name || 'Unknown',
          exams_taken: 0,
          total_score: 0,
          total_max_score: 0,
          percentages: [],
        });
      }

      const student = studentMap.get(studentId);
      student.exams_taken += 1;
      student.total_score += attempt.score || 0;
      student.total_max_score += attempt.max_score || 0;
      student.percentages.push(attempt.percentage || 0);
    });

    const studentStats = Array.from(studentMap.values()).map((student: any) => ({
      student_id: student.student_id,
      student_number: student.student_number,
      student_name: student.student_name,
      exams_taken: student.exams_taken,
      average_score: student.percentages.length > 0
        ? student.percentages.reduce((sum: number, p: number) => sum + p, 0) / student.percentages.length
        : 0,
      total_points: `${student.total_score} / ${student.total_max_score}`,
    }));

    // Overall course stats
    const totalAttempts = attempts.length;
    const overallAvg = totalAttempts > 0
      ? attempts.reduce((sum: number, a: any) => sum + (a.percentage || 0), 0) / totalAttempts
      : 0;

    res.json({
      success: true,
      data: {
        course: {
          id: course.id,
          title: course.title,
        },
        overall: {
          total_exams: exams?.length || 0,
          total_submissions: totalAttempts,
          unique_students: studentMap.size,
          average_score: overallAvg,
        },
        exam_stats: examStats,
        student_stats: studentStats,
      },
    });
  } catch (error: any) {
    console.error('Error fetching course analytics:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch analytics',
      details: error.message,
    });
  }
});

export default router;
