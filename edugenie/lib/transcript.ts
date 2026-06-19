import { YoutubeTranscript } from 'youtube-transcript';
import type { TranscriptResponse } from 'youtube-transcript';
import { FALLBACK_TRANSCRIPT, FALLBACK_ITEMS } from './fallback';

// Primary API
const RAPIDAPI_KEY = process.env.RAPIDAPI_KEY;
const RAPIDAPI_HOST = process.env.RAPIDAPI_HOST || 'youtube-transcript3.p.rapidapi.com';

// Backup APIs
const RAPIDAPI_KEY_BACKUP = process.env.RAPIDAPI_KEY_BACKUP;
const RAPIDAPI_HOST_BACKUP = process.env.RAPIDAPI_HOST_BACKUP || 'youtube-transcript-api-1.p.rapidapi.com';
const TRANSCRIPT_API_KEY = process.env.TRANSCRIPT_API_KEY;

const MAX_RETRIES = 3;
const RETRY_DELAY_MS = 1000;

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

async function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function fetchFromRapidAPI(
  videoUrl: string,
  apiKey: string,
  apiHost: string,
  apiName: string = 'RapidAPI'
): Promise<string | null> {
  try {
    for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
      try {
        const response = await fetch(
          `https://${apiHost}/api/transcript-with-url?url=${encodeURIComponent(videoUrl)}&flat_text=false`,
          {
            method: 'GET',
            headers: {
              'x-rapidapi-key': apiKey,
              'x-rapidapi-host': apiHost,
            },
            signal: AbortSignal.timeout(12000),
          }
        );

        if (!response.ok) {
          if (response.status === 429 || response.status === 503) {
            if (attempt < MAX_RETRIES) {
              console.warn(`${apiName} attempt ${attempt} rate limited. Retrying...`);
              await delay(RETRY_DELAY_MS * attempt);
              continue;
            }
          }
          throw new Error(`${apiName} returned ${response.status}`);
        }

        const data = await response.json();
        if (data.error || !data.transcript) {
          throw new Error(data.error || 'No transcript in response');
        }

        const transcript = data.transcript.map((item: any) => item.text).join(' ');
        if (transcript) {
          console.log(`✅ Got transcript from ${apiName}`);
          return transcript;
        }
      } catch (e) {
        if (attempt < MAX_RETRIES) {
          console.warn(`${apiName} attempt ${attempt} failed. Retrying...`);
          await delay(RETRY_DELAY_MS * attempt);
        } else {
          throw e;
        }
      }
    }
  } catch (error) {
    console.warn(`${apiName} failed: ${error instanceof Error ? error.message : error}`);
  }
  return null;
}

export async function getTranscript(videoUrl: string): Promise<string> {
  try {
    // TIER 1: Primary RapidAPI
    if (RAPIDAPI_KEY) {
      console.log('🔄 Tier 1: Trying Primary RapidAPI...');
      const result = await fetchFromRapidAPI(videoUrl, RAPIDAPI_KEY, RAPIDAPI_HOST, 'Primary RapidAPI');
      if (result) return result;
    }

    // TIER 2: Backup RapidAPI
    if (RAPIDAPI_KEY_BACKUP && RAPIDAPI_HOST_BACKUP) {
      console.log('🔄 Tier 2: Trying Backup RapidAPI...');
      const result = await fetchFromRapidAPI(videoUrl, RAPIDAPI_KEY_BACKUP, RAPIDAPI_HOST_BACKUP, 'Backup RapidAPI');
      if (result) return result;
    }

    // TIER 3: Local YouTube Transcript (direct scraping)
    console.log('🔄 Tier 3: Trying Local YouTube Transcript Fetch...');
    const videoId = extractVideoId(videoUrl);
    if (videoId) {
      const languages = ['en', 'hi'];
      
      for (const lang of languages) {
        try {
          const transcriptData = await YoutubeTranscript.fetchTranscript(videoId, { lang });
          const transcript = transcriptData.map((item: any) => item.text).join(' ');
          if (transcript) {
            console.log(`✅ Got transcript from YouTube (${lang})`);
            return transcript;
          }
        } catch (e) {
          console.warn(`Local fetch failed for ${lang}`);
        }
      }

      // Try without language preference
      try {
        const transcriptData = await YoutubeTranscript.fetchTranscript(videoId);
        const transcript = transcriptData.map((item: any) => item.text).join(' ');
        if (transcript) {
          console.log('✅ Got transcript from YouTube (default)');
          return transcript;
        }
      } catch (e) {
        console.warn('Local fetch failed (default language)');
      }
    }

    // TIER 4: Fallback transcript
    console.log('⚠️ All API tiers failed. Using fallback transcript.');
    return FALLBACK_TRANSCRIPT;
  } catch (error) {
    console.error(
      `Fatal error in transcript fetch: ${error instanceof Error ? error.message : error}. Using fallback.`
    );
    return FALLBACK_TRANSCRIPT;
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
    const isEducational = await isEducationalVideo(videoUrl);

    // TIER 1: Primary RapidAPI
    if (RAPIDAPI_KEY) {
      try {
        const response = await fetch(
          `https://${RAPIDAPI_HOST}/api/transcript-with-url?url=${encodeURIComponent(videoUrl)}&flat_text=false`,
          {
            method: 'GET',
            headers: {
              'x-rapidapi-key': RAPIDAPI_KEY,
              'x-rapidapi-host': RAPIDAPI_HOST,
            },
            signal: AbortSignal.timeout(12000),
          }
        );

        if (response.ok) {
          const data = await response.json();
          if (data.transcript && data.transcript.length > 0) {
            const items: TranscriptItem[] = data.transcript.map((item: any) => ({
              text: item.text,
              start: item.start !== undefined ? item.start : (item.offset || 0),
              duration: item.duration || 0,
            }));
            return { items, language: 'auto', isEducational };
          }
        }
      } catch (e) {
        console.warn('Primary RapidAPI failed for timestamped transcript');
      }
    }

    // TIER 2: Backup RapidAPI
    if (RAPIDAPI_KEY_BACKUP && RAPIDAPI_HOST_BACKUP) {
      try {
        const response = await fetch(
          `https://${RAPIDAPI_HOST_BACKUP}/api/transcript-with-url?url=${encodeURIComponent(videoUrl)}&flat_text=false`,
          {
            method: 'GET',
            headers: {
              'x-rapidapi-key': RAPIDAPI_KEY_BACKUP,
              'x-rapidapi-host': RAPIDAPI_HOST_BACKUP,
            },
            signal: AbortSignal.timeout(12000),
          }
        );

        if (response.ok) {
          const data = await response.json();
          if (data.transcript && data.transcript.length > 0) {
            const items: TranscriptItem[] = data.transcript.map((item: any) => ({
              text: item.text,
              start: item.start !== undefined ? item.start : (item.offset || 0),
              duration: item.duration || 0,
            }));
            return { items, language: 'auto', isEducational };
          }
        }
      } catch (e) {
        console.warn('Backup RapidAPI failed for timestamped transcript');
      }
    }

    // TIER 3: Local YouTube Transcript
    const videoId = extractVideoId(videoUrl);
    if (videoId) {
      const languages = ['en', 'hi'];
      
      for (const lang of languages) {
        try {
          const transcriptData = await YoutubeTranscript.fetchTranscript(videoId, { lang });
          if (transcriptData && transcriptData.length > 0) {
            const items: TranscriptItem[] = transcriptData.map((item: any) => ({
              text: item.text,
              start: item.offset || 0,
              duration: item.duration || 0,
            }));
            return { items, language: lang, isEducational };
          }
        } catch (e) {
          console.warn(`Local transcript fetch failed for ${lang}`);
        }
      }

      // Try without language preference
      try {
        const transcriptData = await YoutubeTranscript.fetchTranscript(videoId);
        if (transcriptData && transcriptData.length > 0) {
          const items: TranscriptItem[] = transcriptData.map((item: any) => ({
            text: item.text,
            start: item.offset || 0,
            duration: item.duration || 0,
          }));
          return { items, language: 'auto', isEducational };
        }
      } catch (e) {
        console.warn('Local transcript fetch failed (default language)');
      }
    }

    // TIER 4: Fallback
    return {
      items: FALLBACK_ITEMS,
      language: 'en',
      isEducational: true,
    };
  } catch (error) {
    console.error(`Timestamped transcript error: ${error instanceof Error ? error.message : error}`);
    return {
      items: FALLBACK_ITEMS,
      language: 'en',
      isEducational: true,
    };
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
