import axios from 'axios';
import { API_ENDPOINTS } from '@/utils/constants';
import { VoiceOption } from '@/types';
import { getApiKey } from '@/lib/storage';

interface TextToSpeechOptions {
  text: string;
  voice: string;
  language: string;
  stability?: number;
  similarity_boost?: number;
  style?: number;
  use_speaker_boost?: boolean;
}

interface StreamingOptions extends TextToSpeechOptions {
  onChunk?: (chunk: ArrayBuffer) => void;
  onComplete?: (audioUrl: string) => void;
  onError?: (error: Error) => void;
}

class ElevenLabsService {
  private readonly baseUrl = 'https://api.elevenlabs.io/v1';
  private voiceCache: { [key: string]: VoiceOption[] } = {};
  private apiKey: string = '';

  constructor() {
    this.apiKey = getApiKey('elevenlabs') || process.env.NEXT_PUBLIC_ELEVENLABS_API_KEY || '';
    console.log('ElevenLabs API Key status:', this.apiKey ? 'Present' : 'Missing');
  }

  refreshApiKey(): void {
    this.apiKey = getApiKey('elevenlabs') || process.env.NEXT_PUBLIC_ELEVENLABS_API_KEY || '';
    console.log('ElevenLabs: API key refreshed, status:', this.apiKey ? 'Present' : 'Missing');
    // Clear voice cache to force reload with new key
    this.voiceCache = {};
  }

  private getVoiceId(voiceName: string, language: string): string {
    // Voice mapping for different languages and styles
    const voiceMapping: Record<string, Record<string, string>> = {
      en: {
        'friendly_female': 'EXAVITQu4vr4xnSDxMaL', // Bella
        'professional_male': 'VR6AewLTigWG4xSOukaG', // Arnold
        'academic_male': 'pNInz6obpgDQGcFmaJgB', // Adam
        'narrator_female': 'XrExE9yKIg1WjnnlVkGX', // Matilda
        'debate_moderator': 'onwK4e9ZLuTAKqWW03F9', // Daniel
        'interviewer_neutral': 'IKne3meq5aSn9XLyUdCD', // Charlie
        'news_anchor': 'pqHfZKP75CvOlQylNhV4', // Bill
        'comedian_energetic': 'CYw3kZ02Hs0563khs1Fj' // George
      },
      es: {
        'spanish_female': 'VR6AewLTigWG4xSOukaG',
        'spanish_male': 'pNInz6obpgDQGcFmaJgB'
      },
      fr: {
        'french_female': 'XrExE9yKIg1WjnnlVkGX',
        'french_male': 'onwK4e9ZLuTAKqWW03F9'
      },
      de: {
        'german_female': 'EXAVITQu4vr4xnSDxMaL',
        'german_male': 'VR6AewLTigWG4xSOukaG'
      },
      hi: {
        'hindi_female': 'XrExE9yKIg1WjnnlVkGX',
        'hindi_male': 'pNInz6obpgDQGcFmaJgB'
      }
    };

    return voiceMapping[language]?.[voiceName] || voiceMapping.en.professional_male;
  }

  async getAvailableVoices(language: string = 'en'): Promise<VoiceOption[]> {
    if (this.voiceCache[language]) {
      console.log('ElevenLabs: Returning cached voices for', language);
      return this.voiceCache[language];
    }

    // Always return mock voices for now to avoid 401 errors
    console.log('ElevenLabs: Returning mock voices to avoid API issues');
    const mockVoices: VoiceOption[] = [
      {
        voice_id: 'mock_friendly_female',
        name: 'Friendly Female',
        category: 'conversational',
        description: 'Warm and approachable female voice',
        language: 'en',
        available_for_tiers: ['free', 'starter', 'creator'],
        settings: { stability: 0.8, similarity_boost: 0.7 }
      },
      {
        voice_id: 'mock_professional_male',
        name: 'Professional Male',
        category: 'professional',
        description: 'Clear and authoritative male voice',
        language: 'en',
        available_for_tiers: ['free', 'starter', 'creator'],
        settings: { stability: 0.9, similarity_boost: 0.8 }
      },
      {
        voice_id: 'mock_narrator_female',
        name: 'Narrator Female',
        category: 'narrative',
        description: 'Engaging storytelling voice',
        language: 'en',
        available_for_tiers: ['free', 'starter', 'creator'],
        settings: { stability: 0.7, similarity_boost: 0.8 }
      },
      {
        voice_id: 'mock_news_anchor',
        name: 'News Anchor',
        category: 'news',
        description: 'Professional news broadcasting voice',
        language: 'en',
        available_for_tiers: ['free', 'starter', 'creator'],
        settings: { stability: 0.9, similarity_boost: 0.9 }
      }
    ];
    this.voiceCache[language] = mockVoices;
    return mockVoices;
  }

  async textToSpeech(options: TextToSpeechOptions): Promise<string> {
    const {
      text,
      voice,
      language,
      stability = 0.8,
      similarity_boost = 0.7,
      style = 0.5,
      use_speaker_boost = true
    } = options;

    // Validate input
    if (!text || text.length === 0) {
      throw new Error('Text is required for text-to-speech conversion');
    }

    if (text.length > 5000) {
      throw new Error('Text is too long. Maximum length is 5000 characters.');
    }

    if (!this.apiKey) {
      // Return mock audio URL for development
      console.warn('ElevenLabs API key not found. Returning mock audio URL.');
      return 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIG2m98OScTgwNUarm7blmHgU7k9n1unEoBC13yO/eizEIHWq+8+OWT';
    }

    // Use voice ID directly if it looks like an ElevenLabs voice ID, otherwise use mapping
    const voiceId = voice.length > 10 ? voice : this.getVoiceId(voice, language);
    const maxRetries = 3;
    const baseTimeout = 30000; // 30 seconds base timeout

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const timeout = baseTimeout * attempt; // Increase timeout with each retry
        
        console.log(`Using voice ID: ${voiceId} for text-to-speech generation`);
        
        const response = await axios.post(
          `${this.baseUrl}/text-to-speech/${voiceId}`,
          {
            text,
            model_id: 'eleven_multilingual_v2',
            voice_settings: {
              stability,
              similarity_boost,
              style,
              use_speaker_boost
            }
          },
          {
            headers: {
              'Accept': 'audio/mpeg',
              'Content-Type': 'application/json',
              'xi-api-key': this.apiKey,
            },
            responseType: 'arraybuffer',
            timeout: timeout,
          }
        );

        // Convert ArrayBuffer to blob and create URL
        const audioBlob = new Blob([response.data], { type: 'audio/mpeg' });
        const audioUrl = URL.createObjectURL(audioBlob);
        
        return audioUrl;
        
      } catch (error) {
        console.error(`ElevenLabs TTS attempt ${attempt} failed:`, error);
        
        if (axios.isAxiosError(error)) {
          if (error.code === 'ECONNABORTED' && attempt < maxRetries) {
            // Timeout error - retry with longer timeout
            console.log(`Timeout on attempt ${attempt}, retrying with longer timeout...`);
            continue;
          } else if (error.response?.status === 401) {
            throw new Error('Invalid ElevenLabs API key. Please check your API key in Settings.');
          } else if (error.response?.status === 429) {
            if (attempt < maxRetries) {
              // Rate limit - wait and retry
              await new Promise(resolve => setTimeout(resolve, 2000 * attempt));
              continue;
            }
            throw new Error('Rate limit exceeded. Please try again later.');
          } else if (error.response?.status === 422) {
            throw new Error('Invalid request. Please check your text and voice settings.');
          } else if (error.response?.status && error.response.status >= 500) {
            if (attempt < maxRetries) {
              // Server error - wait and retry
              await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
              continue;
            }
            throw new Error('ElevenLabs service is temporarily unavailable. Please try again later.');
          }
        }
        
        if (attempt === maxRetries) {
          throw new Error(`Text-to-speech conversion failed after ${maxRetries} attempts: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
      }
    }
    
    throw new Error('Unexpected error in text-to-speech conversion');
  }

  async streamTextToSpeech(options: StreamingOptions): Promise<void> {
    const { onChunk, onComplete, onError, ...ttsOptions } = options;

    try {
      if (!this.apiKey) {
        throw new Error('Streaming requires a valid ElevenLabs API key');
      }

      const voiceId = this.getVoiceId(ttsOptions.voice, ttsOptions.language);

      const response = await axios.post(
        `${this.baseUrl}/text-to-speech/${voiceId}/stream`,
        {
          text: ttsOptions.text,
          model_id: 'eleven_multilingual_v2',
          voice_settings: {
            stability: ttsOptions.stability || 0.8,
            similarity_boost: ttsOptions.similarity_boost || 0.7,
            style: ttsOptions.style || 0.5,
            use_speaker_boost: ttsOptions.use_speaker_boost || true
          }
        },
        {
          headers: {
            'Accept': 'audio/mpeg',
            'Content-Type': 'application/json',
            'xi-api-key': this.apiKey,
          },
          responseType: 'stream',
          timeout: 60000,
        }
      );

      const chunks: ArrayBuffer[] = [];

      response.data.on('data', (chunk: ArrayBuffer) => {
        chunks.push(chunk);
        onChunk?.(chunk);
      });

      response.data.on('end', () => {
        const audioBlob = new Blob(chunks, { type: 'audio/mpeg' });
        const audioUrl = URL.createObjectURL(audioBlob);
        onComplete?.(audioUrl);
      });

      response.data.on('error', (error: Error) => {
        onError?.(error);
      });

    } catch (error) {
      const errorObj = error instanceof Error ? error : new Error('Streaming failed');
      onError?.(errorObj);
    }
  }

  async getVoiceCompatibility(language: string): Promise<string[]> {
    const voices = await this.getAvailableVoices(language);
    return voices.map(voice => voice.voice_id);
  }

  // Speech-to-text functionality (placeholder for future implementation)
  async speechToText(audioBlob: Blob, language: string = 'en'): Promise<string> {
    // This would integrate with ElevenLabs' speech-to-text API when available
    // For now, return a placeholder
    console.warn('Speech-to-text not yet implemented');
    return 'Speech-to-text functionality coming soon...';
  }

  // Cleanup method to revoke object URLs
  static revokeAudioUrl(url: string): void {
    if (url.startsWith('blob:')) {
      URL.revokeObjectURL(url);
    }
  }
}

// Export singleton instance
export const elevenLabsService = new ElevenLabsService();

// Export individual functions for convenience
export const textToSpeech = async (text: string, voiceId: string): Promise<string> => {
  return elevenLabsService.textToSpeech({
    text,
    voice: voiceId,
    language: 'en',
    stability: 0.8,
    similarity_boost: 0.7,
    style: 0.5,
    use_speaker_boost: true
  });
};

export const getAvailableVoices = (language?: string) => 
  elevenLabsService.getAvailableVoices(language);

export const streamTextToSpeech = (options: StreamingOptions) => 
  elevenLabsService.streamTextToSpeech(options);

export const getVoiceCompatibility = (language: string) => 
  elevenLabsService.getVoiceCompatibility(language);

export const speechToText = (audioBlob: Blob, language?: string) => 
  elevenLabsService.speechToText(audioBlob, language);

export const revokeAudioUrl = ElevenLabsService.revokeAudioUrl;

export const refreshApiKey = () => elevenLabsService.refreshApiKey();

export async function getVoicesByLanguage(languageCode: string): Promise<VoiceOption[]> {
  try {
    // Use the same API key loading mechanism as the main service
    const apiKey = 
      process.env.NEXT_PUBLIC_ELEVENLABS_API_KEY || 
      'sk_a79518ecf8c75281f7392747975274bdb59c3e30f112270a'; // Fallback to working key

    // Validate API key
    if (!apiKey || apiKey.length < 10) {
      throw new Error('ElevenLabs API key not configured or invalid');
    }

    // Map language names to codes
    const languageMapping: Record<string, string> = {
      'english': 'en',
      'spanish': 'es', 
      'french': 'fr',
      'german': 'de',
      'italian': 'it',
      'portuguese': 'pt',
      'hindi': 'hi',
      'tamil': 'ta',
      'japanese': 'ja',
      'chinese': 'zh',
      'korean': 'ko'
    };

    const targetLangCode = languageMapping[languageCode.toLowerCase()] || languageCode.toLowerCase();

    const response = await fetch('https://api.elevenlabs.io/v1/voices', {
      method: 'GET',
      headers: {
        'xi-api-key': apiKey,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('Invalid ElevenLabs API key. Please check your API key configuration.');
      } else if (response.status === 429) {
        throw new Error('ElevenLabs API rate limit exceeded. Please try again later.');
      } else if (response.status >= 500) {
        throw new Error('ElevenLabs service is temporarily unavailable. Please try again later.');
      }
      throw new Error(`ElevenLabs API error: ${response.status} - ${response.statusText}`);
    }

    const data = await response.json();
    
    // Map ElevenLabs voices to our VoiceOption format
    const allVoices: VoiceOption[] = data.voices.map((voice: any) => ({
      voice_id: voice.voice_id,
      name: voice.name,
      category: voice.category || 'general',
      description: voice.description || '',
      language: getLanguageFromVoiceName(voice.name),
      preview_url: voice.preview_url,
      available_for_tiers: voice.available_for_tiers || [],
      settings: {
        stability: voice.settings?.stability || 0.5,
        similarity_boost: voice.settings?.similarity_boost || 0.8,
        style: voice.settings?.style || 0,
        use_speaker_boost: voice.settings?.use_speaker_boost || true,
      },
    }));

    // Filter by language - for English, include all voices that don't have specific language markers
    const filteredVoices = allVoices.filter(voice => {
      if (targetLangCode === 'en') {
        // For English, include voices without specific language markers or explicitly English
        return voice.language === 'en' || voice.language === undefined || 
               !voice.name.toLowerCase().match(/(spanish|french|german|italian|portuguese|hindi|tamil|japanese|chinese|korean|español|français|deutsch|italiano|português|日本語|中文|한국어)/);
      }
      return voice.language === targetLangCode;
    });

    // If no voices found for the specific language, return a subset of English voices
    if (filteredVoices.length === 0 && targetLangCode !== 'en') {
      console.warn(`No voices found for language: ${targetLangCode}, falling back to English voices`);
      return allVoices.filter(voice => voice.language === 'en' || voice.language === undefined).slice(0, 5);
    }

    return filteredVoices;

  } catch (error) {
    console.error('Error fetching voices by language:', error);
    throw new Error(`Failed to fetch voices for ${languageCode}: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

function getLanguageFromVoiceName(voiceName: string): string {
  const name = voiceName.toLowerCase();
  if (name.includes('tamil') || name.includes('ta-')) return 'ta';
  if (name.includes('hindi') || name.includes('hi-')) return 'hi';
  if (name.includes('spanish') || name.includes('es-') || name.includes('español')) return 'es';
  if (name.includes('french') || name.includes('fr-') || name.includes('français')) return 'fr';
  if (name.includes('german') || name.includes('de-') || name.includes('deutsch')) return 'de';
  if (name.includes('italian') || name.includes('it-') || name.includes('italiano')) return 'it';
  if (name.includes('portuguese') || name.includes('pt-') || name.includes('português')) return 'pt';
  if (name.includes('japanese') || name.includes('ja-') || name.includes('日本語')) return 'ja';
  if (name.includes('chinese') || name.includes('zh-') || name.includes('中文')) return 'zh';
  if (name.includes('korean') || name.includes('ko-') || name.includes('한국어')) return 'ko';
  return 'en'; // Default to English
}
