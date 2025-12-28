import { createClient } from '@supabase/supabase-js';
import { gradeOpenEndedAnswer } from './ai-question-generator.service';
import logger from '../utils/logger';

const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY || '';

let supabase: any = null;

if (supabaseUrl && supabaseServiceKey && !supabaseServiceKey.includes('PLACEHOLDER')) {
  supabase = createClient(supabaseUrl, supabaseServiceKey);
}

interface GradingResult {
  question_id: string;
  question_type: string;
  points_earned: number;
  max_points: number;
  is_correct?: boolean;
  feedback?: string;
  confidence?: number;
  needs_review?: boolean;
}

interface ExamGradingResult {
  attempt_id: string;
  total_score: number;
  max_score: number;
  percentage: number;
  grading_results: GradingResult[];
  graded_at: string;
  needs_manual_review: boolean;
}

/**
 * Grade a multiple choice question
 */
function gradeMCQ(
  studentAnswer: string,
  correctOptionId: string,
  points: number
): GradingResult {
  const isCorrect = studentAnswer === correctOptionId;

  return {
    question_id: '',
    question_type: 'multiple_choice',
    points_earned: isCorrect ? points : 0,
    max_points: points,
    is_correct: isCorrect,
    feedback: isCorrect ? 'Correct answer!' : 'Incorrect answer.',
    confidence: 100,
    needs_review: false,
  };
}

/**
 * Grade a fill-in-the-blank question with fuzzy matching
 */
function gradeFillBlank(
  studentAnswer: string,
  correctAnswer: string,
  points: number
): GradingResult {
  // Normalize answers for comparison
  const normalize = (str: string) =>
    str.trim().toLowerCase().replace(/[^\w\s]/g, '');

  const normalizedStudent = normalize(studentAnswer);
  const normalizedCorrect = normalize(correctAnswer);

  // Exact match
  if (normalizedStudent === normalizedCorrect) {
    return {
      question_id: '',
      question_type: 'fill_blank',
      points_earned: points,
      max_points: points,
      is_correct: true,
      feedback: 'Correct answer!',
      confidence: 100,
      needs_review: false,
    };
  }

  // Fuzzy matching - calculate similarity
  const similarity = calculateSimilarity(normalizedStudent, normalizedCorrect);

  // Award partial credit based on similarity
  let pointsEarned = 0;
  let feedback = 'Incorrect answer.';
  let needsReview = false;

  if (similarity >= 0.9) {
    // Very close match - likely typo
    pointsEarned = points * 0.9;
    feedback = 'Answer is very close to correct answer (minor spelling error).';
    needsReview = true;
  } else if (similarity >= 0.7) {
    // Somewhat similar
    pointsEarned = points * 0.5;
    feedback = 'Answer partially matches the correct answer.';
    needsReview = true;
  }

  return {
    question_id: '',
    question_type: 'fill_blank',
    points_earned: Math.round(pointsEarned * 100) / 100,
    max_points: points,
    is_correct: pointsEarned === points,
    feedback,
    confidence: similarity * 100,
    needs_review: needsReview || similarity < 1.0,
  };
}

/**
 * Calculate string similarity using Levenshtein distance
 */
function calculateSimilarity(str1: string, str2: string): number {
  const longer = str1.length > str2.length ? str1 : str2;
  const shorter = str1.length > str2.length ? str2 : str1;

  if (longer.length === 0) return 1.0;

  const editDistance = levenshteinDistance(longer, shorter);
  return (longer.length - editDistance) / longer.length;
}

/**
 * Calculate Levenshtein distance between two strings
 */
function levenshteinDistance(str1: string, str2: string): number {
  const matrix: number[][] = [];

  for (let i = 0; i <= str2.length; i++) {
    matrix[i] = [i];
  }

  for (let j = 0; j <= str1.length; j++) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= str2.length; i++) {
    for (let j = 1; j <= str1.length; j++) {
      if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1
        );
      }
    }
  }

  return matrix[str2.length][str1.length];
}

/**
 * Grade an open-ended question using AI
 */
async function gradeOpenEnded(
  questionText: string,
  studentAnswer: string,
  modelAnswer: string,
  rubric: Array<{ criterion: string; points: number }>,
  maxPoints: number
): Promise<GradingResult> {
  try {
    const result = await gradeOpenEndedAnswer(
      questionText,
      studentAnswer,
      modelAnswer,
      rubric
    );

    return {
      question_id: '',
      question_type: 'open_ended',
      points_earned: result.score,
      max_points: maxPoints,
      is_correct: result.score === maxPoints,
      feedback: result.feedback,
      confidence: result.confidence,
      needs_review: result.confidence < 70,
    };
  } catch (error) {
    logger.error('AI grading failed:', error);
    // Return needs review if AI grading fails
    return {
      question_id: '',
      question_type: 'open_ended',
      points_earned: 0,
      max_points: maxPoints,
      is_correct: false,
      feedback: 'AI grading failed. This answer needs manual review.',
      confidence: 0,
      needs_review: true,
    };
  }
}

/**
 * Grade an entire exam attempt
 */
export async function gradeExamAttempt(
  attemptId: string
): Promise<ExamGradingResult | null> {
  try {
    if (!supabase) {
      throw new Error('Database not configured');
    }

    // Get exam attempt
    const { data: attempt, error: attemptError } = await supabase
      .from('exam_attempts')
      .select('*')
      .eq('id', attemptId)
      .single();

    if (attemptError || !attempt) {
      throw new Error('Exam attempt not found');
    }

    // Get exam questions with correct answers
    const { data: questions, error: questionsError } = await supabase
      .from('exam_questions')
      .select(`
        *,
        question_options (*)
      `)
      .eq('exam_id', attempt.exam_id)
      .order('order_index', { ascending: true });

    if (questionsError) throw questionsError;

    const studentAnswers = attempt.answers || {};
    const gradingResults: GradingResult[] = [];
    let totalScore = 0;
    let maxScore = 0;
    let needsManualReview = false;

    // Grade each question
    for (const question of questions || []) {
      maxScore += question.points;

      const studentAnswer = studentAnswers[question.id];
      let result: GradingResult;

      // Skip if no answer provided
      if (!studentAnswer || studentAnswer.trim() === '') {
        result = {
          question_id: question.id,
          question_type: question.question_type,
          points_earned: 0,
          max_points: question.points,
          is_correct: false,
          feedback: 'No answer provided.',
          confidence: 100,
          needs_review: false,
        };
      } else {
        // Grade based on question type
        switch (question.question_type) {
          case 'multiple_choice':
            const correctOption = question.question_options?.find(
              (opt: any) => opt.is_correct
            );
            result = gradeMCQ(
              studentAnswer,
              correctOption?.id || '',
              question.points
            );
            break;

          case 'fill_blank':
            result = gradeFillBlank(
              studentAnswer,
              question.correct_answer || '',
              question.points
            );
            break;

          case 'open_ended':
            result = await gradeOpenEnded(
              question.question_text,
              studentAnswer,
              question.model_answer || '',
              question.rubric || [],
              question.points
            );
            break;

          default:
            result = {
              question_id: question.id,
              question_type: question.question_type,
              points_earned: 0,
              max_points: question.points,
              is_correct: false,
              feedback: 'Unknown question type.',
              confidence: 0,
              needs_review: true,
            };
        }
      }

      result.question_id = question.id;
      gradingResults.push(result);
      totalScore += result.points_earned;

      if (result.needs_review) {
        needsManualReview = true;
      }
    }

    const percentage = maxScore > 0 ? (totalScore / maxScore) * 100 : 0;
    const gradedAt = new Date().toISOString();

    // Update exam attempt with grading results
    const { error: updateError } = await supabase
      .from('exam_attempts')
      .update({
        score: totalScore,
        max_score: maxScore,
        percentage: percentage,
        grading_results: gradingResults,
        graded_at: gradedAt,
        needs_review: needsManualReview,
      })
      .eq('id', attemptId);

    if (updateError) throw updateError;

    logger.info(`Exam attempt ${attemptId} graded: ${totalScore}/${maxScore} (${percentage.toFixed(1)}%)`);

    return {
      attempt_id: attemptId,
      total_score: totalScore,
      max_score: maxScore,
      percentage: percentage,
      grading_results: gradingResults,
      graded_at: gradedAt,
      needs_manual_review: needsManualReview,
    };
  } catch (error: any) {
    logger.error('Error grading exam attempt:', error);
    return null;
  }
}

/**
 * Regrade a specific question in an exam attempt
 */
export async function regradeQuestion(
  attemptId: string,
  questionId: string,
  manualScore: number,
  manualFeedback?: string
): Promise<boolean> {
  try {
    if (!supabase) {
      throw new Error('Database not configured');
    }

    // Get current attempt
    const { data: attempt, error: attemptError } = await supabase
      .from('exam_attempts')
      .select('*')
      .eq('id', attemptId)
      .single();

    if (attemptError || !attempt) {
      throw new Error('Exam attempt not found');
    }

    const gradingResults = attempt.grading_results || [];

    // Find and update the specific question result
    const questionIndex = gradingResults.findIndex(
      (r: GradingResult) => r.question_id === questionId
    );

    if (questionIndex === -1) {
      throw new Error('Question not found in grading results');
    }

    // Update the grading result
    gradingResults[questionIndex] = {
      ...gradingResults[questionIndex],
      points_earned: manualScore,
      feedback: manualFeedback || gradingResults[questionIndex].feedback,
      needs_review: false,
      confidence: 100,
    };

    // Recalculate total score
    const totalScore = gradingResults.reduce(
      (sum: number, r: GradingResult) => sum + r.points_earned,
      0
    );
    const maxScore = attempt.max_score;
    const percentage = maxScore > 0 ? (totalScore / maxScore) * 100 : 0;
    const needsReview = gradingResults.some((r: GradingResult) => r.needs_review);

    // Update attempt
    const { error: updateError } = await supabase
      .from('exam_attempts')
      .update({
        score: totalScore,
        percentage: percentage,
        grading_results: gradingResults,
        needs_review: needsReview,
      })
      .eq('id', attemptId);

    if (updateError) throw updateError;

    logger.info(`Question ${questionId} regraded in attempt ${attemptId}`);
    return true;
  } catch (error: any) {
    logger.error('Error regrading question:', error);
    return false;
  }
}
