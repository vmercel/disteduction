// AI Service for exam generation and grading using OpenAI
// API key will be provided by the user

const OPENAI_API_KEY = process.env.EXPO_PUBLIC_OPENAI_API_KEY || '';

export interface GenerateQuestionsRequest {
  content: string;
  numMCQ: number;
  numFillBlank: number;
  numOpenEnded: number;
  pointsPerMCQ: number;
  pointsPerFillBlank: number;
  pointsPerOpenEnded: number;
}

export interface GeneratedQuestion {
  type: 'mcq' | 'fill_blank' | 'open_ended';
  text: string;
  options?: string[];
  correct_answer: any;
  points: number;
  grading_rubric?: any;
}

export async function generateExamQuestions(request: GenerateQuestionsRequest): Promise<GeneratedQuestion[]> {
  if (!OPENAI_API_KEY) {
    throw new Error('OpenAI API key not configured. Please add EXPO_PUBLIC_OPENAI_API_KEY to your environment.');
  }

  const prompt = `You are an expert exam creator. Based on the following educational content, generate exam questions.

Content:
${request.content}

Generate exactly:
- ${request.numMCQ} Multiple Choice Questions (${request.pointsPerMCQ} points each)
- ${request.numFillBlank} Fill-in-the-Blank Questions (${request.pointsPerFillBlank} points each)
- ${request.numOpenEnded} Open-Ended Questions (${request.pointsPerOpenEnded} points each)

Return a JSON array where each question has:
- type: "mcq" | "fill_blank" | "open_ended"
- text: the question text
- options: array of 4 options (MCQ only)
- correct_answer: for MCQ (0-3 index), for fill_blank (array of acceptable answers), for open_ended (model answer)
- points: point value
- grading_rubric: for open_ended only (object with criteria and point allocations)

Ensure questions test understanding, not just memorization.`;

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-4',
        messages: [
          {
            role: 'system',
            content: 'You are an expert educational assessment creator. Always respond with valid JSON only.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.7,
        max_tokens: 4000,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json() as any;
      throw new Error(errorData.error?.message || 'Failed to generate questions');
    }

    const data = await response.json() as any;
    const content = data.choices[0]?.message?.content;

    if (!content) {
      throw new Error('No response from AI');
    }

    // Parse the JSON response
    const questions = JSON.parse(content);
    return questions;
  } catch (error: any) {
    throw new Error(`AI generation failed: ${error.message}`);
  }
}

export interface GradeOpenEndedRequest {
  question: string;
  studentAnswer: string;
  modelAnswer: string;
  gradingRubric: any;
  maxPoints: number;
}

export interface GradingResult {
  score: number;
  feedback: string;
  confidence: number;
}

export async function gradeOpenEndedAnswer(request: GradeOpenEndedRequest): Promise<GradingResult> {
  if (!OPENAI_API_KEY) {
    throw new Error('OpenAI API key not configured');
  }

  const prompt = `Grade the following student answer for an open-ended question.

Question: ${request.question}

Model Answer: ${request.modelAnswer}

Grading Rubric: ${JSON.stringify(request.gradingRubric, null, 2)}

Student Answer: ${request.studentAnswer}

Max Points: ${request.maxPoints}

Provide:
1. score: numerical score (0 to ${request.maxPoints})
2. feedback: detailed feedback explaining the grade
3. confidence: how confident you are in this grade (0.0 to 1.0)

Return only valid JSON with these three fields.`;

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-4',
        messages: [
          {
            role: 'system',
            content: 'You are an expert grader. Be fair but rigorous. Always respond with valid JSON only.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.3,
        max_tokens: 1000,
      }),
    });

    if (!response.ok) {
      throw new Error('Failed to grade answer');
    }

    const data = await response.json() as any;
    const content = data.choices[0]?.message?.content;
    const result = JSON.parse(content);

    return {
      score: Math.min(result.score, request.maxPoints),
      feedback: result.feedback,
      confidence: result.confidence,
    };
  } catch (error: any) {
    throw new Error(`AI grading failed: ${error.message}`);
  }
}
