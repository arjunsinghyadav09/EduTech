import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { ApiResponse, AIGeneratedQuiz } from '@/types';
import { z } from 'zod';

const QuizSchema = z.object({
  topic: z.string().min(3).max(200),
  content: z.string().min(20).max(5000),
  numQuestions: z.number().int().min(3).max(15).default(5),
});

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser();
    if (!user) return NextResponse.json<ApiResponse>({ success: false, error: 'Unauthorized' }, { status: 401 });

    const body = await request.json();
    const parsed = QuizSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json<ApiResponse>({ success: false, error: parsed.error.errors[0].message }, { status: 400 });
    }

    const { topic, content, numQuestions } = parsed.data;

    if (!process.env.GEMINI_API_KEY) {
      // Mock quiz response
      const mockQuiz: AIGeneratedQuiz = {
        questions: Array.from({ length: numQuestions }, (_, i) => ({
          question: `Sample question ${i + 1} about ${topic}?`,
          options: [`Option A`, `Option B`, `Option C`, `Option D`],
          correctAnswer: 0,
          explanation: `Option A is correct because it accurately describes the concept.`,
        })),
      };
      return NextResponse.json<ApiResponse<AIGeneratedQuiz>>({ success: true, data: mockQuiz });
    }

    const prompt = `Based on the following educational content about "${topic}", generate ${numQuestions} multiple choice questions.

Content: ${content.slice(0, 2000)}

Respond ONLY with a JSON object:
{
  "questions": [
    {
      "question": "question text",
      "options": ["option A", "option B", "option C", "option D"],
      "correctAnswer": 0,
      "explanation": "why this answer is correct"
    }
  ]
}

correctAnswer is the 0-based index of the correct option.`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.5, maxOutputTokens: 2048 },
        }),
      }
    );

    const geminiData = await response.json();
    const text = geminiData.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('Invalid AI response');

    const quiz: AIGeneratedQuiz = JSON.parse(jsonMatch[0]);

    return NextResponse.json<ApiResponse<AIGeneratedQuiz>>({ success: true, data: quiz });
  } catch (error) {
    console.error('[AI_QUIZ]', error);
    return NextResponse.json<ApiResponse>({ success: false, error: 'Failed to generate quiz' }, { status: 500 });
  }
}
