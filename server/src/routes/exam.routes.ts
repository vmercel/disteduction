import { Router, Request, Response } from 'express';
import { createClient } from '@supabase/supabase-js';
import { logger } from '../utils/logger';
import { generateQuestions } from '../services/ai-question-generator.service';

const router = Router();

const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY || '';

let supabase: any = null;
if (supabaseUrl && supabaseServiceKey && !supabaseServiceKey.includes('PLACEHOLDER')) {
  supabase = createClient(supabaseUrl, supabaseServiceKey);
}

// Create exam
router.post('/', async (req: Request, res: Response) => {
  try {
    if (!supabase) {
      return res.status(503).json({
        success: false,
        error: 'Database not configured',
      });
    }

    const examData = req.body;

    const { data: exam, error } = await supabase
      .from('exams')
      .insert({
        course_id: examData.course_id,
        title: examData.title,
        material_id: examData.material_id,
        page_ranges: examData.page_ranges,
        duration_minutes: examData.duration_minutes,
        start_time: examData.start_time,
        end_time: examData.end_time,
        shuffle_questions: examData.shuffle_questions,
        shuffle_options: examData.shuffle_options,
        allow_retakes: examData.allow_retakes,
        max_attempts: examData.max_attempts,
        show_correct_answers: examData.show_correct_answers,
        show_results_immediately: examData.show_results_immediately,
        status: 'draft',
      })
      .select()
      .single();

    if (error) throw error;

    logger.info(`Exam created: ${exam.id}`);

    res.status(201).json({
      success: true,
      data: exam,
    });
  } catch (error: any) {
    logger.error('Create exam error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to create exam',
    });
  }
});

// Get exams for a course
router.get('/course/:courseId', async (req: Request, res: Response) => {
  try {
    if (!supabase) {
      return res.json({ success: true, data: [] });
    }

    const { courseId } = req.params;

    const { data: exams, error } = await supabase
      .from('exams')
      .select('*')
      .eq('course_id', courseId)
      .order('created_at', { ascending: false });

    if (error) throw error;

    res.json({
      success: true,
      data: exams || [],
    });
  } catch (error: any) {
    logger.error('Fetch exams error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to fetch exams',
    });
  }
});

// Get single exam
router.get('/:examId', async (req: Request, res: Response) => {
  try {
    if (!supabase) {
      return res.status(503).json({
        success: false,
        error: 'Database not configured',
      });
    }

    const { examId } = req.params;

    const { data: exam, error } = await supabase
      .from('exams')
      .select('*')
      .eq('id', examId)
      .single();

    if (error) throw error;

    if (!exam) {
      return res.status(404).json({
        success: false,
        error: 'Exam not found',
      });
    }

    res.json({
      success: true,
      data: exam,
    });
  } catch (error: any) {
    logger.error('Fetch exam error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to fetch exam',
    });
  }
});

// Update exam
router.put('/:examId', async (req: Request, res: Response) => {
  try {
    if (!supabase) {
      return res.status(503).json({
        success: false,
        error: 'Database not configured',
      });
    }

    const { examId } = req.params;
    const updates = req.body;

    const { data: exam, error } = await supabase
      .from('exams')
      .update(updates)
      .eq('id', examId)
      .select()
      .single();

    if (error) throw error;

    logger.info(`Exam updated: ${examId}`);

    res.json({
      success: true,
      data: exam,
    });
  } catch (error: any) {
    logger.error('Update exam error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to update exam',
    });
  }
});

// Delete exam
router.delete('/:examId', async (req: Request, res: Response) => {
  try {
    if (!supabase) {
      return res.status(503).json({
        success: false,
        error: 'Database not configured',
      });
    }

    const { examId } = req.params;

    // Delete associated questions first
    await supabase.from('questions').delete().eq('exam_id', examId);

    // Delete exam
    const { error } = await supabase.from('exams').delete().eq('id', examId);

    if (error) throw error;

    logger.info(`Exam deleted: ${examId}`);

    res.json({
      success: true,
      message: 'Exam deleted successfully',
    });
  } catch (error: any) {
    logger.error('Delete exam error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to delete exam',
    });
  }
});

// Publish exam
router.post('/:examId/publish', async (req: Request, res: Response) => {
  try {
    if (!supabase) {
      return res.status(503).json({
        success: false,
        error: 'Database not configured',
      });
    }

    const { examId } = req.params;

    const { data: exam, error } = await supabase
      .from('exams')
      .update({ status: 'published', published_at: new Date().toISOString() })
      .eq('id', examId)
      .select()
      .single();

    if (error) throw error;

    logger.info(`Exam published: ${examId}`);

    res.json({
      success: true,
      data: exam,
    });
  } catch (error: any) {
    logger.error('Publish exam error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to publish exam',
    });
  }
});

// Generate questions with AI
router.post('/:examId/generate-questions', async (req: Request, res: Response) => {
  try {
    if (!supabase) {
      return res.status(503).json({
        success: false,
        error: 'Database not configured',
      });
    }

    const { examId } = req.params;
    const { questionCounts, questionPoints, pageRanges, materialId } = req.body;

    // Get material content
    const { data: material } = await supabase
      .from('materials')
      .select('parsed_content, title')
      .eq('id', materialId)
      .single();

    if (!material) {
      return res.status(404).json({
        success: false,
        error: 'Material not found',
      });
    }

    // Extract content from page ranges
    const content = extractContentFromRanges(material.parsed_content, pageRanges);

    // Generate questions using AI
    const questions = await generateQuestions({
      content,
      questionCounts,
      questionPoints,
      context: material.title,
    });

    // Save questions to database
    const questionsToInsert = questions.map((q: any, index: number) => ({
      exam_id: examId,
      question_type: q.type,
      question_text: q.question,
      points: q.points,
      order_num: index + 1,
      options: q.options || null,
      correct_answer: q.correctAnswer,
      explanation: q.explanation || null,
      rubric: q.rubric || null,
    }));

    const { data: savedQuestions, error } = await supabase
      .from('questions')
      .insert(questionsToInsert)
      .select();

    if (error) throw error;

    logger.info(`Generated ${questions.length} questions for exam ${examId}`);

    res.json({
      success: true,
      data: savedQuestions,
    });
  } catch (error: any) {
    logger.error('Generate questions error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to generate questions',
    });
  }
});

// Get exam questions
router.get('/:examId/questions', async (req: Request, res: Response) => {
  try {
    if (!supabase) {
      return res.json({ success: true, data: [] });
    }

    const { examId } = req.params;

    const { data: questions, error } = await supabase
      .from('questions')
      .select('*')
      .eq('exam_id', examId)
      .order('order_num', { ascending: true });

    if (error) throw error;

    res.json({
      success: true,
      data: questions || [],
    });
  } catch (error: any) {
    logger.error('Fetch questions error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to fetch questions',
    });
  }
});

// Helper function to extract content from page ranges
function extractContentFromRanges(content: string, pageRanges: Array<{ start: number; end: number }>): string {
  // For now, return the full content
  // In a production app, you'd parse the content by pages and extract only specified ranges
  return content;
}

export default router;
