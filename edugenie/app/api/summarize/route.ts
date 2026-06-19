import { NextRequest, NextResponse } from 'next/server';
import { getTranscript } from '@/lib/transcript';
import { generateResponse, detectLanguage } from '@/lib/openai';
import { getErrorMessage } from '@/lib/errors';

export const maxDuration = 30;

export async function POST(request: NextRequest) {
  try {
    const { videoUrl, language = 'english' } = await request.json();

    if (!videoUrl) {
      return NextResponse.json(
        { success: false, error: 'Video URL is required' },
        { status: 400 }
      );
    }

    const transcript = await getTranscript(videoUrl);

    const systemPrompt = `Create a comprehensive structured summary of this lecture. Include:
    1. Main topic overview
    2. Key concepts (with timestamps if available)
    3. Important takeaways
    4. Real-world applications
    5. Summary in bullet points`;

    const response = await generateResponse(
      transcript,
      'Summarize this lecture',
      language,
      systemPrompt
    );

    return NextResponse.json({
      success: true,
      data: {
        summary: response,
        language,
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: `Summarization failed: ${getErrorMessage(error)}` },
      { status: 500 }
    );
  }
}
