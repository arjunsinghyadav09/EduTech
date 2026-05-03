import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { AIOutlineSchema } from '@/lib/validations';
import { ApiResponse, AIGeneratedOutline } from '@/types';

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser();
    if (!user) return NextResponse.json<ApiResponse>({ success: false, error: 'Unauthorized' }, { status: 401 });
    if (user.role === 'student') {
      return NextResponse.json<ApiResponse>({ success: false, error: 'Only educators can use AI generation' }, { status: 403 });
    }

    const body = await request.json();
    const parsed = AIOutlineSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json<ApiResponse>({ success: false, error: parsed.error.errors[0].message }, { status: 400 });
    }

    const { topic, level, targetAudience, numModules } = parsed.data;

    if (!process.env.GEMINI_API_KEY) {
      // Return a mock response if no API key configured
      const mockOutline: AIGeneratedOutline = {
        title: `Complete ${topic} Course`,
        description: `A comprehensive ${level} course on ${topic} designed for ${targetAudience}.`,
        modules: Array.from({ length: numModules }, (_, i) => ({
          title: `Module ${i + 1}: ${topic} - Part ${i + 1}`,
          description: `In-depth coverage of ${topic} concepts - part ${i + 1}`,
          topics: [`Topic A`, `Topic B`, `Topic C`, `Practical Exercise`],
          estimatedDuration: 45,
        })),
        targetAudience,
        prerequisites: [`Basic understanding of the field`, `Willingness to learn`],
        learningOutcomes: [
          `Understand core ${topic} concepts`,
          `Apply ${topic} in real projects`,
          `Build production-ready solutions`,
        ],
      };
      return NextResponse.json<ApiResponse<AIGeneratedOutline>>({ success: true, data: mockOutline });
    }

    // Call Gemini API
    const prompt = `You are an expert curriculum designer. Create a detailed course outline for the following:

Topic: ${topic}
Level: ${level}
Target Audience: ${targetAudience}
Number of Modules: ${numModules}

Respond ONLY with a valid JSON object matching this exact structure:
{
  "title": "course title",
  "description": "compelling 2-3 sentence course description",
  "modules": [
    {
      "title": "module title",
      "description": "module description (1-2 sentences)",
      "topics": ["topic 1", "topic 2", "topic 3"],
      "estimatedDuration": 45
    }
  ],
  "targetAudience": "description of ideal student",
  "prerequisites": ["prerequisite 1", "prerequisite 2"],
  "learningOutcomes": ["outcome 1", "outcome 2", "outcome 3"]
}`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 2048,
          },
        }),
      }
    );

    if (!response.ok) {
      throw new Error('Gemini API request failed');
    }

    const geminiData = await response.json();
    const text = geminiData.candidates?.[0]?.content?.parts?.[0]?.text || '';

    // Parse JSON from response
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('Invalid AI response format');

    const outline: AIGeneratedOutline = JSON.parse(jsonMatch[0]);

    return NextResponse.json<ApiResponse<AIGeneratedOutline>>({ success: true, data: outline });
  } catch (error) {
    console.error('[AI_OUTLINE]', error);
    return NextResponse.json<ApiResponse>(
      { success: false, error: 'Failed to generate course outline' },
      { status: 500 }
    );
  }
}
