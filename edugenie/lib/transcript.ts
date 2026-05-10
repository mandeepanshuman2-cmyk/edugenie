import { YoutubeTranscript } from 'youtube-transcript';

interface TranscriptCache {
  [key: string]: string;
}

const transcriptCache: TranscriptCache = {};

export async function getTranscript(videoUrl: string): Promise<string> {
  try {
    // Extract video ID from URL
    const videoId = extractVideoId(videoUrl);
    if (!videoId) {
      throw new Error('Invalid YouTube URL');
    }

    // Check cache
    if (transcriptCache[videoId]) {
      return transcriptCache[videoId];
    }

    // Try fetching with different languages
    let transcript = '';
    try {
      const transcriptData = await YoutubeTranscript.fetchTranscript(videoId, {
        lang: 'en',
      });
      transcript = transcriptData.map((item: any) => item.text).join(' ');
    } catch (e) {
      try {
        const transcriptData = await YoutubeTranscript.fetchTranscript(videoId, {
          lang: 'hi',
        });
        transcript = transcriptData.map((item: any) => item.text).join(' ');
      } catch (e2) {
        const transcriptData = await YoutubeTranscript.fetchTranscript(videoId);
        transcript = transcriptData.map((item: any) => item.text).join(' ');
      }
    }

    if (!transcript) {
      throw new Error('No transcript available');
    }

    // Cache the transcript
    transcriptCache[videoId] = transcript;

    // Return first 8000 characters
    return transcript.substring(0, 8000);
  } catch (error) {
    throw new Error(`Failed to fetch transcript: ${error}`);
  }
}

function extractVideoId(url: string): string | null {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match && match[1]) {
      return match[1];
    }
  }

  return null;
}
