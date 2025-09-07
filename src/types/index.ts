export interface Topic {
  id: string;
  name: string;
  description?: string;
  category: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  estimatedDuration: number; // in minutes
}

export interface LearningStyle {
  id: string;
  name: string;
  description: string;
  icon: string;
  promptTemplate: string;
  voiceSettings: VoiceSettings;
  estimatedDuration: number;
}

export interface VoiceSettings {
  voice: string;
  speed: number;
  pitch: number;
  stability: number;
}

export interface Language {
  code: string;
  name: string;
  flag: string;
  supportedVoices: string[];
}

export interface LearningSession {
  id: string;
  topic: string;
  style: LearningStyle;
  language: Language;
  content: string;
  audioUrl?: string;
  duration: number;
  timestamp: Date;
  completed: boolean;
  progress: number; // 0-100
}

export interface User {
  id: string;
  name: string;
  email: string;
  preferences: UserPreferences;
  stats: UserStats;
  badges: Badge[];
}

export interface UserPreferences {
  defaultLanguage: string;
  defaultStyle: string;
  darkMode: boolean;
  autoPlay: boolean;
  playbackSpeed: number;
  apiKeys?: ApiKeys;
}

export interface UserStats {
  totalSessions: number;
  totalDuration: number; // in minutes
  currentStreak: number;
  longestStreak: number;
  favoriteStyle: string;
  topicsLearned: string[];
  languagesUsed: string[];
  lastActivity: string;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  criteria: BadgeCriteria;
  progress: number;
  maxProgress: number;
  unlocked: boolean;
  unlockedDate?: Date;
  level?: number;
  category: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
}

export interface BadgeCriteria {
  type: 'streak' | 'styles' | 'languages' | 'topics' | 'speed' | 'sessions';
  target: number;
  condition?: string;
}

export interface TemplateCollection {
  id: string;
  name: string;
  description: string;
  icon: string;
  topics: Topic[];
  recommendedStyles: string[];
  targetAudience: string;
}

export interface AudioPlayerState {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  playbackRate: number;
  isLoading: boolean;
}

export interface VoiceInteraction {
  id: string;
  sessionId: string;
  question: string;
  answer: string;
  timestamp: Date;
  audioUrl?: string;
}

export interface VoiceOption {
  voice_id: string;
  name: string;
  category: string;
  description: string;
  language: string;
  preview_url?: string;
  available_for_tiers: string[];
  settings: {
    stability: number;
    similarity_boost: number;
    style?: number;
    use_speaker_boost?: boolean;
  };
}

export interface LearningSection {
  id: string;
  title: string;
  description: string;
  estimatedDuration: number;
  order: number;
  content?: string;
  audioUrl?: string;
  transcription?: string;
  status: 'pending' | 'generating' | 'completed' | 'error';
  progress: number;
}

export interface StructuredLearning {
  id: string;
  topic: string;
  sections: LearningSection[];
  totalDuration: number;
  completedSections: number;
  currentSection: number;
  status: 'initializing' | 'generating' | 'ready' | 'completed';
  createdAt: Date;
}

export interface ApiKeys {
  gemini?: string;
  elevenlabs?: string;
  newsapi?: string;
}
