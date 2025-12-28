import OpenAI from 'openai';
import { logger } from '../utils/logger';

const openaiApiKey = process.env.OPENAI_API_KEY || '';

let openai: OpenAI | null = null;

if (!openaiApiKey || openaiApiKey.includes('PLACEHOLDER')) {
  logger.warn('OpenAI API key not configured - AI features will be disabled');
  logger.warn('Please add valid OPENAI_API_KEY to server/.env to enable AI question generation');
} else {
  openai = new OpenAI({
    apiKey: openaiApiKey,
  });
}

interface QuestionCounts {
  mcq: number;
  fillBlank: number;
  openEnded: number;
}

interface QuestionPoints {
  mcq: number;
  fillBlank: number;
  openEnded: number;
}

interface GenerateQuestionsParams {
  content: string;
  questionCounts: QuestionCounts;
  questionPoints: QuestionPoints;
  context: string;
}

interface GeneratedQuestion {
  type: 'mcq' | 'fillBlank' | 'openEnded';
  question: string;
  points: number;
  options?: string[];
  correctAnswer: string | number;
  explanation?: string;
  rubric?: Array<{ criterion: string; points: number }>;
}

export async function generateQuestions(params: GenerateQuestionsParams): Promise<GeneratedQuestion[]> {
  const { content, questionCounts, questionPoints, context } = params;

  if (!openai) {
    throw new Error('OpenAI API key not configured. Please add OPENAI_API_KEY to .env');
  }

  logger.info('Generating questions with AI...');

  try {
    const prompt = buildPrompt(content, questionCounts, questionPoints, context);

    const completion = await openai.chat.completions.create({
      model: 'gpt-4-turbo-preview',
      messages: [
        {
          role: 'system',
          content: `You are an expert educator and test designer. Your task is to create high-quality, challenging, and fair exam questions based on provided educational content. Always follow the specified format exactly.`,
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.7,
      response_format: { type: 'json_object' },
    });

    const responseText = completion.choices[0].message.content;
    if (!responseText) {
      throw new Error('No response from OpenAI');
    }

    const parsedResponse = JSON.parse(responseText);
    const questions = parseQuestions(parsedResponse, questionPoints);

    logger.info(`Successfully generated ${questions.length} questions`);

    return questions;
  } catch (error: any) {
    logger.error('AI question generation error:', error);

    // Fallback to sample questions if AI fails
    logger.warn('Falling back to sample questions');
    return generateSampleQuestions(questionCounts, questionPoints);
  }
}

function buildPrompt(
  content: string,
  questionCounts: QuestionCounts,
  questionPoints: QuestionPoints,
  context: string
): string {
  return `Generate exam questions based on the following educational content from "${context}".

CONTENT:
${content.substring(0, 8000)} ${content.length > 8000 ? '...(content truncated)' : ''}

REQUIREMENTS:
- Generate exactly ${questionCounts.mcq} Multiple Choice Questions (MCQ)
- Generate exactly ${questionCounts.fillBlank} Fill-in-the-Blank Questions
- Generate exactly ${questionCounts.openEnded} Open-Ended Questions

QUESTION SPECIFICATIONS:

1. Multiple Choice Questions (MCQ):
   - Each MCQ should have exactly 4 options (A, B, C, D)
   - Only one correct answer
   - Options should be plausible and of similar length
   - Include a brief explanation for the correct answer
   - Focus on testing understanding, not just memorization

2. Fill-in-the-Blank Questions:
   - Design questions where a single word or short phrase is missing
   - The blank should test key concepts
   - Provide the exact correct answer
   - Answers should be unambiguous

3. Open-Ended Questions:
   - Require detailed explanations or analysis
   - Should assess critical thinking and comprehension
   - Include a model answer
   - Provide a rubric with 2-3 criteria for grading

OUTPUT FORMAT (JSON):
{
  "questions": [
    {
      "type": "mcq",
      "question": "Question text here?",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctAnswer": 0,
      "explanation": "Explanation of why this is correct"
    },
    {
      "type": "fillBlank",
      "question": "Question text with _____ for the blank",
      "correctAnswer": "exact answer text",
      "explanation": "Why this answer is correct"
    },
    {
      "type": "openEnded",
      "question": "Question requiring detailed explanation?",
      "modelAnswer": "Comprehensive model answer",
      "rubric": [
        {"criterion": "Identifies key concept", "points": ${questionPoints.openEnded * 0.4}},
        {"criterion": "Provides examples", "points": ${questionPoints.openEnded * 0.3}},
        {"criterion": "Demonstrates critical analysis", "points": ${questionPoints.openEnded * 0.3}}
      ]
    }
  ]
}

Ensure all questions are:
- Relevant to the content provided
- Clear and unambiguous
- At an appropriate difficulty level
- Free from bias
- Properly formatted`;
}

function parseQuestions(response: any, questionPoints: QuestionPoints): GeneratedQuestion[] {
  const questions: GeneratedQuestion[] = [];

  if (!response.questions || !Array.isArray(response.questions)) {
    throw new Error('Invalid response format from AI');
  }

  for (const q of response.questions) {
    switch (q.type) {
      case 'mcq':
        questions.push({
          type: 'mcq',
          question: q.question,
          points: questionPoints.mcq,
          options: q.options,
          correctAnswer: q.correctAnswer,
          explanation: q.explanation,
        });
        break;

      case 'fillBlank':
        questions.push({
          type: 'fillBlank',
          question: q.question,
          points: questionPoints.fillBlank,
          correctAnswer: q.correctAnswer,
          explanation: q.explanation,
        });
        break;

      case 'openEnded':
        questions.push({
          type: 'openEnded',
          question: q.question,
          points: questionPoints.openEnded,
          correctAnswer: q.modelAnswer || '',
          rubric: q.rubric || [],
        });
        break;
    }
  }

  return questions;
}

function generateSampleQuestions(
  questionCounts: QuestionCounts,
  questionPoints: QuestionPoints
): GeneratedQuestion[] {
  const questions: GeneratedQuestion[] = [];

  // Generate MCQs
  for (let i = 0; i < questionCounts.mcq; i++) {
    questions.push({
      type: 'mcq',
      question: `Sample Multiple Choice Question ${i + 1}?`,
      points: questionPoints.mcq,
      options: [
        'Option A - Incorrect',
        'Option B - Correct',
        'Option C - Incorrect',
        'Option D - Incorrect',
      ],
      correctAnswer: 1,
      explanation: 'This is the correct answer because...',
    });
  }

  // Generate Fill-in-the-Blank
  for (let i = 0; i < questionCounts.fillBlank; i++) {
    questions.push({
      type: 'fillBlank',
      question: `Complete this sentence with the correct term: The _____ is a fundamental concept.`,
      points: questionPoints.fillBlank,
      correctAnswer: 'answer',
      explanation: 'This term refers to...',
    });
  }

  // Generate Open-Ended
  for (let i = 0; i < questionCounts.openEnded; i++) {
    questions.push({
      type: 'openEnded',
      question: `Explain the concept discussed in the material and provide examples.`,
      points: questionPoints.openEnded,
      correctAnswer:
        'A comprehensive answer should include: definition, key characteristics, examples, and real-world applications.',
      rubric: [
        { criterion: 'Provides clear definition', points: questionPoints.openEnded * 0.4 },
        { criterion: 'Includes relevant examples', points: questionPoints.openEnded * 0.3 },
        { criterion: 'Demonstrates understanding', points: questionPoints.openEnded * 0.3 },
      ],
    });
  }

  return questions;
}

export async function gradeOpenEndedAnswer(
  question: string,
  studentAnswer: string,
  modelAnswer: string,
  rubric: Array<{ criterion: string; points: number }>
): Promise<{ score: number; feedback: string; confidence: number }> {
  if (!openai) {
    throw new Error('OpenAI API key not configured. Please add OPENAI_API_KEY to .env');
  }

  try {
    const prompt = `You are an expert grader. Grade the following student answer using the provided rubric.

QUESTION:
${question}

MODEL ANSWER:
${modelAnswer}

STUDENT ANSWER:
${studentAnswer}

RUBRIC:
${rubric.map((r, i) => `${i + 1}. ${r.criterion} (${r.points} points)`).join('\n')}

Provide your grading in the following JSON format:
{
  "score": <total points awarded>,
  "feedback": "<constructive feedback for the student>",
  "confidence": <confidence level from 0 to 100>,
  "rubricScores": [
    {"criterion": "<criterion name>", "pointsAwarded": <points>, "maxPoints": <max points>}
  ]
}

Be fair but strict. Award partial credit where appropriate.`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4-turbo-preview',
      messages: [
        {
          role: 'system',
          content:
            'You are an expert educator specializing in fair and consistent grading of student work.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.3,
      response_format: { type: 'json_object' },
    });

    const responseText = completion.choices[0].message.content;
    if (!responseText) {
      throw new Error('No response from OpenAI');
    }

    const result = JSON.parse(responseText);

    return {
      score: result.score,
      feedback: result.feedback,
      confidence: result.confidence,
    };
  } catch (error: any) {
    logger.error('AI grading error:', error);

    // Fallback to basic grading
    return {
      score: 0,
      feedback: 'Automatic grading failed. Manual review required.',
      confidence: 0,
    };
  }
}
