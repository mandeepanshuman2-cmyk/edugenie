import { YoutubeTranscript } from 'youtube-transcript';
import type { TranscriptResponse } from 'youtube-transcript';

export interface TranscriptItem {
  text: string;
  start: number;
  duration: number;
}

export interface TimestampedTranscript {
  items: TranscriptItem[];
  language: string;
  isEducational: boolean;
}

export async function getTranscript(videoUrl: string): Promise<string> {
  try {
    // Extract video ID from URL
    const videoId = extractVideoId(videoUrl);
    if (!videoId) {
      throw new Error('Invalid YouTube URL');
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

    // Return first 8000 characters
    return transcript.substring(0, 8000);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    throw new Error(`Failed to fetch transcript: ${message}`);
  }
}

function extractVideoId(videoUrl: string): string | null {
  const trimmed = videoUrl.trim();

  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return trimmed;
  }

  try {
    const url = new URL(trimmed);
    const host = url.hostname.replace(/^www\./, '');

    if (host === 'youtu.be') {
      return url.pathname.split('/').filter(Boolean)[0] || null;
    }

    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'music.youtube.com') {
      const watchId = url.searchParams.get('v');
      if (watchId) return watchId;

      const [kind, id] = url.pathname.split('/').filter(Boolean);
      if (['embed', 'shorts', 'live'].includes(kind) && id) {
        return id;
      }
    }
  } catch {
    const match = trimmed.match(/(?:v=|youtu\.be\/|embed\/|shorts\/|live\/)([a-zA-Z0-9_-]{11})/);
    return match?.[1] || null;
  }

  return null;
}

export async function getTimestampedTranscript(videoUrl: string): Promise<TimestampedTranscript> {
  try {
    const videoId = extractVideoId(videoUrl);
    if (!videoId) {
      throw new Error('Invalid YouTube URL');
    }

    let transcriptData: TranscriptResponse[] = [];
    let language = 'en';

    // Try fetching with different languages
    try {
      transcriptData = await YoutubeTranscript.fetchTranscript(videoId, {
        lang: 'en',
      });
      language = 'en';
    } catch (e) {
      try {
        transcriptData = await YoutubeTranscript.fetchTranscript(videoId, {
          lang: 'hi',
        });
        language = 'hi';
      } catch (e2) {
        transcriptData = await YoutubeTranscript.fetchTranscript(videoId);
        language = 'auto';
      }
    }

    if (!transcriptData || transcriptData.length === 0) {
      throw new Error('No transcript available');
    }

    // Convert to TranscriptItem format
    const items: TranscriptItem[] = transcriptData.map((item) => ({
      text: item.text,
      start: item.offset || 0,
      duration: item.duration || 0,
    }));

    const isEducational = await isEducationalVideo(videoUrl);

    return {
      items,
      language,
      isEducational,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    throw new Error(`Failed to fetch timestamped transcript: ${message}`);
  }
}

// Keywords to identify educational videos
const EDUCATIONAL_KEYWORDS = [
  'lecture',
  'tutorial',
  'course',
  'lesson',
  'class',
  'education',
  'learning',
  'how to',
  'explained',
  'understanding',
  'python',
  'javascript',
  'react',
  'node',
  'database',
  'web development',
  'programming',
  'mathematics',
  'physics',
  'chemistry',
  'biology',
  'history',
  'geography',
  'english',
  'hindi',
  'language',
  'science',
  'technology',
  'engineering',
  'computer',
  'algorithm',
  'data structure',
  'machine learning',
  'artificial intelligence',
];

export async function isEducationalVideo(videoUrl: string): Promise<boolean> {
  try {
    // For now, accept all videos with transcripts (simplified check)
    // In production, you'd fetch video metadata via YouTube API
    // For MVP, we'll check basic keywords but default to true
    const urlLower = videoUrl.toLowerCase();
    
    // Check if URL contains educational keywords
    const hasEducationalKeyword = EDUCATIONAL_KEYWORDS.some(keyword => 
      urlLower.includes(keyword)
    );

    // If keywords found, definitely educational
    if (hasEducationalKeyword) {
      return true;
    }

    // Default to true for all other videos (we'll show transcript for any video with captions)
    return true;
  } catch (error) {
    return true; // Default to allowing transcript
  }
}
