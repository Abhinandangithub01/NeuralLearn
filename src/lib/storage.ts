import { LearningSession, UserStats, Badge, UserPreferences, ApiKeys } from '@/types';

const STORAGE_KEYS = {
  LEARNING_SESSIONS: 'voice_learning_sessions',
  RECENT_TOPICS: 'voice_learning_recent_topics',
  USER_PREFERENCES: 'voice_learning_preferences',
  USER_STATS: 'voice_learning_user_stats',
  BADGES: 'voice_learning_badges',
  STREAK_DATA: 'voice_learning_streak',
  SETTINGS: 'neural_learn_settings',
  API_KEYS: 'neural_learn_api_keys'
} as const;

interface StreakData {
  currentStreak: number;
  longestStreak: number;
  lastLearningDate: string;
}

interface UserSettings {
  theme: 'cyberpunk' | 'gamified';
  language: string;
  darkMode: boolean;
}

class StorageService {
  private isClient = typeof window !== 'undefined';

  private getItem<T>(key: string, defaultValue: T): T {
    if (!this.isClient) return defaultValue;
    
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch (error) {
      console.error(`Error reading from localStorage for key ${key}:`, error);
      return defaultValue;
    }
  }

  private setItem<T>(key: string, value: T): void {
    if (!this.isClient) return;
    
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error(`Error writing to localStorage for key ${key}:`, error);
    }
  }

  saveLearningSession(
    topic: string,
    style: string,
    duration: number,
    language: string,
    content: string,
    audioUrl?: string
  ): string {
    const session: LearningSession = {
      id: `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      topic,
      style: { id: style } as any,
      language: { code: language } as any,
      content,
      audioUrl,
      duration,
      timestamp: new Date(),
      completed: true,
      progress: 100
    };

    const sessions = this.getLearningHistory();
    sessions.unshift(session);

    if (sessions.length > 100) {
      sessions.splice(100);
    }

    this.setItem(STORAGE_KEYS.LEARNING_SESSIONS, sessions);
    this.updateUserStats(session);
    this.updateStreak();
    this.checkBadgeProgress();

    return session.id;
  }

  getLearningHistory(limit?: number): LearningSession[] {
    const sessions = this.getItem<LearningSession[]>(STORAGE_KEYS.LEARNING_SESSIONS, []);
    
    const processedSessions = sessions.map(session => ({
      ...session,
      timestamp: new Date(session.timestamp)
    }));

    return limit ? processedSessions.slice(0, limit) : processedSessions;
  }

  private updateUserStats(session: LearningSession): void {
    const stats = this.getItem<UserStats>(STORAGE_KEYS.USER_STATS, {
      totalSessions: 0,
      totalDuration: 0,
      currentStreak: 0,
      longestStreak: 0,
      favoriteStyle: 'podcast',
      topicsLearned: [],
      languagesUsed: [],
      lastActivity: 'Never'
    });
    
    stats.totalSessions += 1;
    stats.totalDuration += session.duration;
    
    if (!stats.topicsLearned.includes(session.topic)) {
      stats.topicsLearned.push(session.topic);
    }
    
    const languageCode = typeof session.language === 'string' ? session.language : session.language.code;
    if (!stats.languagesUsed.includes(languageCode)) {
      stats.languagesUsed.push(languageCode);
    }
    
    const sessions = this.getLearningHistory();
    const styleCounts: Record<string, number> = {};
    
    sessions.forEach(s => {
      const styleId = typeof s.style === 'string' ? s.style : s.style.id;
      styleCounts[styleId] = (styleCounts[styleId] || 0) + 1;
    });
    
    const mostUsedStyle = Object.entries(styleCounts)
      .sort(([,a], [,b]) => b - a)[0]?.[0];
    
    if (mostUsedStyle) {
      stats.favoriteStyle = mostUsedStyle;
    }
    
    this.setItem(STORAGE_KEYS.USER_STATS, stats);
  }

  getUserStats(): UserStats {
    const defaultStats: UserStats = {
      totalSessions: 0,
      totalDuration: 0,
      currentStreak: 0,
      longestStreak: 0,
      favoriteStyle: 'podcast',
      topicsLearned: [],
      languagesUsed: [],
      lastActivity: 'Never'
    };

    const stats = this.getItem<UserStats>(STORAGE_KEYS.USER_STATS, defaultStats);
    const streakData = this.getStreakData();
    const sessions = this.getLearningHistory(1);
    const lastActivity = sessions.length > 0 
      ? new Date(sessions[0].timestamp).toLocaleDateString()
      : 'Never';
    
    return {
      ...stats,
      currentStreak: streakData.currentStreak,
      longestStreak: streakData.longestStreak,
      lastActivity,
      topicsLearned: stats.topicsLearned
    };
  }

  private updateStreak(): void {
    const streakData = this.getStreakData();
    const today = new Date().toDateString();
    const lastDate = streakData.lastLearningDate;

    if (lastDate === today) {
      return;
    }

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayString = yesterday.toDateString();

    if (lastDate === yesterdayString) {
      streakData.currentStreak += 1;
    } else if (lastDate !== '') {
      streakData.currentStreak = 1;
    } else {
      streakData.currentStreak = 1;
    }

    if (streakData.currentStreak > streakData.longestStreak) {
      streakData.longestStreak = streakData.currentStreak;
    }

    streakData.lastLearningDate = today;
    this.setItem(STORAGE_KEYS.STREAK_DATA, streakData);
  }

  getStreakData(): StreakData {
    return this.getItem<StreakData>(STORAGE_KEYS.STREAK_DATA, {
      currentStreak: 0,
      longestStreak: 0,
      lastLearningDate: ''
    });
  }

  getBadges(): Badge[] {
    const savedBadges = this.getItem<Badge[]>(STORAGE_KEYS.BADGES, []);
    
    if (savedBadges.length === 0) {
      const initialBadges: Badge[] = [
        {
          id: 'style-explorer',
          name: 'Style Explorer',
          description: 'Try all 8 learning styles',
          icon: '🎨',
          unlocked: false,
          progress: 0,
          maxProgress: 8,
          category: 'Learning',
          rarity: 'common',
          criteria: { type: 'styles', target: 8 }
        },
        {
          id: 'consistency-champion',
          name: 'Consistency Champion',
          description: '7-day learning streak',
          icon: '🏆',
          unlocked: false,
          progress: 0,
          maxProgress: 7,
          category: 'Progress',
          rarity: 'legendary',
          criteria: { type: 'streak', target: 7 }
        },
        {
          id: 'quick-learner',
          name: 'Quick Learner',
          description: 'Complete topic in under 5 minutes',
          icon: '⚡',
          unlocked: false,
          progress: 0,
          maxProgress: 1,
          category: 'Special',
          rarity: 'rare',
          criteria: { type: 'speed', target: 5 }
        }
      ];
      this.setItem(STORAGE_KEYS.BADGES, initialBadges);
      return initialBadges;
    }

    return savedBadges;
  }

  private checkBadgeProgress(): void {
    const badges = this.getBadges();
    const stats = this.getUserStats();
    const sessions = this.getLearningHistory();
    const streakData = this.getStreakData();
    
    let badgesUpdated = false;

    badges.forEach(badge => {
      if (badge.unlocked) return;

      let newProgress = badge.progress;

      switch (badge.criteria.type) {
        case 'styles':
          const styleIds = sessions.map(s => 
            typeof s.style === 'string' ? s.style : s.style.id
          );
          const uniqueStyles = styleIds.filter((style, index) => styleIds.indexOf(style) === index);
          newProgress = uniqueStyles.length;
          break;

        case 'sessions':
          newProgress = stats.totalSessions;
          break;

        case 'streak':
          newProgress = streakData.currentStreak;
          break;

        case 'languages':
          newProgress = stats.languagesUsed.length;
          break;

        case 'speed':
          const fastSessions = sessions.filter(s => s.duration < badge.criteria.target);
          newProgress = fastSessions.length > 0 ? 1 : 0;
          break;
      }

      if (newProgress !== badge.progress) {
        badge.progress = newProgress;
        badgesUpdated = true;

        if (newProgress >= badge.criteria.target && !badge.unlocked) {
          badge.unlocked = true;
          badge.unlockedDate = new Date();
        }
      }
    });

    if (badgesUpdated) {
      this.setItem(STORAGE_KEYS.BADGES, badges);
    }
  }

  getUserPreferences(): UserPreferences {
    const defaultPreferences: UserPreferences = {
      defaultLanguage: 'en',
      defaultStyle: 'podcast',
      darkMode: false,
      autoPlay: false,
      playbackSpeed: 1.0
    };

    return this.getItem<UserPreferences>(STORAGE_KEYS.USER_PREFERENCES, defaultPreferences);
  }

  saveUserPreferences(preferences: Partial<UserPreferences>): void {
    const current = this.getUserPreferences();
    const updated = { ...current, ...preferences };
    this.setItem(STORAGE_KEYS.USER_PREFERENCES, updated);
  }

  getRecentTopics(limit: number = 10): string[] {
    const sessions = this.getLearningHistory(limit);
    const topics = sessions.map(s => s.topic);
    return topics.filter((topic, index) => topics.indexOf(topic) === index);
  }

  clearHistory(): void {
    if (!this.isClient) return;
    
    Object.values(STORAGE_KEYS).forEach(key => {
      localStorage.removeItem(key);
    });
  }

  exportData(): string {
    if (!this.isClient) return '{}';
    
    const data = {
      sessions: this.getLearningHistory(),
      stats: this.getUserStats(),
      preferences: this.getUserPreferences(),
      badges: this.getBadges(),
      streak: this.getStreakData(),
      exportDate: new Date().toISOString()
    };
    
    return JSON.stringify(data, null, 2);
  }

  importData(jsonData: string): boolean {
    if (!this.isClient) return false;
    
    try {
      const data = JSON.parse(jsonData);
      
      if (data.sessions) {
        this.setItem(STORAGE_KEYS.LEARNING_SESSIONS, data.sessions);
      }
      if (data.stats) {
        this.setItem(STORAGE_KEYS.USER_STATS, data.stats);
      }
      if (data.preferences) {
        this.setItem(STORAGE_KEYS.USER_PREFERENCES, data.preferences);
      }
      if (data.badges) {
        this.setItem(STORAGE_KEYS.BADGES, data.badges);
      }
      if (data.streak) {
        this.setItem(STORAGE_KEYS.STREAK_DATA, data.streak);
      }
      
      return true;
    } catch (error) {
      console.error('Error importing data:', error);
      return false;
    }
  }

  getWeeklyActivity(): Array<{ date: string; sessions: number; duration: number }> {
    const sessions = this.getLearningHistory();
    const today = new Date();
    const weekData: Array<{ date: string; sessions: number; duration: number }> = [];
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateString = date.toISOString().split('T')[0];
      
      const daySessions = sessions.filter(session => 
        new Date(session.timestamp).toISOString().split('T')[0] === dateString
      );
      
      const totalDuration = daySessions.reduce((sum, session) => sum + session.duration, 0);
      
      weekData.push({
        date: dateString,
        sessions: daySessions.length,
        duration: totalDuration
      });
    }
    
    return weekData;
  }

  async saveSettings(settings: UserSettings): Promise<void> {
    try {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));
    } catch (error) {
      console.error('Error saving settings:', error);
      throw error;
    }
  };

  loadSettings(): UserPreferences | null {
    try {
      const settings = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      if (!settings) return null;
      
      const parsed = JSON.parse(settings);
      // Convert UserSettings to UserPreferences format
      return {
        defaultLanguage: parsed.language || 'en',
        defaultStyle: 'friendly', // default style
        darkMode: parsed.darkMode || false,
        autoPlay: false, // default value
        playbackSpeed: 1.0 // default value
      };
    } catch (error) {
      console.error('Error loading settings:', error);
      return null;
    }
  };

  saveApiKeys(apiKeys: ApiKeys): void {
    this.setItem(STORAGE_KEYS.API_KEYS, apiKeys);
  }

  getApiKeys(): ApiKeys {
    return this.getItem<ApiKeys>(STORAGE_KEYS.API_KEYS, {});
  }

  getApiKey(service: 'gemini' | 'elevenlabs' | 'newsapi'): string | undefined {
    const apiKeys = this.getApiKeys();
    return apiKeys[service];
  }

  updateApiKey(service: 'gemini' | 'elevenlabs' | 'newsapi', key: string): void {
    const apiKeys = this.getApiKeys();
    apiKeys[service] = key;
    this.saveApiKeys(apiKeys);
  }

  removeApiKey(service: 'gemini' | 'elevenlabs' | 'newsapi'): void {
    const apiKeys = this.getApiKeys();
    delete apiKeys[service];
    this.saveApiKeys(apiKeys);
  }
}

// Export singleton instance
export const storageService = new StorageService();

// Export individual functions for convenience
export const saveLearningSession = (topic: string, style: string, duration: number, language: string, content: string, audioUrl?: string) => storageService.saveLearningSession(topic, style, duration, language, content, audioUrl);
export const getLearningHistory = () => storageService.getLearningHistory();
export const getRecentTopics = (limit?: number) => storageService.getRecentTopics(limit);
export const getUserStats = () => storageService.getUserStats();
export const getUserStatsNew = () => storageService.getUserStats();
export const getBadges = () => storageService.getBadges();
export const getStreakData = () => storageService.getStreakData();
export const getWeeklyActivity = () => storageService.getWeeklyActivity();
export const getRecentSessions = () => storageService.getLearningHistory(5);
export const saveSettings = (settings: UserSettings) => storageService.saveSettings(settings);
export const loadSettings = () => storageService.loadSettings();
export const saveApiKeys = (apiKeys: ApiKeys) => storageService.saveApiKeys(apiKeys);
export const getApiKeys = () => storageService.getApiKeys();
export const getApiKey = (service: 'gemini' | 'elevenlabs' | 'newsapi') => storageService.getApiKey(service);
export const updateApiKey = (service: 'gemini' | 'elevenlabs' | 'newsapi', key: string) => storageService.updateApiKey(service, key);
export const removeApiKey = (service: 'gemini' | 'elevenlabs' | 'newsapi') => storageService.removeApiKey(service);
