'use client';

import { useState, useEffect } from 'react';
import { 
  BarChart3, 
  Clock, 
  Trophy, 
  TrendingUp, 
  BookOpen, 
  Play,
  Calendar,
  Star,
  Target,
  Award
} from 'lucide-react';
import { 
  getUserStats, 
  getLearningHistory, 
  getBadges, 
  getWeeklyActivity,
  getStreakData 
} from '@/lib/storage';
import { LEARNING_STYLES, LANGUAGES } from '@/utils/constants';
import { UserStats, LearningSession, Badge } from '@/types';

// Define the actual return type of getUserStats
type DashboardStats = {
  totalSessions: number;
  totalDuration: number;
  topicsLearned: string[];
  currentStreak: number;
  longestStreak: number;
  favoriteStyle: string;
  languagesUsed: string[];
  lastActivity: string;
};

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentSessions, setRecentSessions] = useState<LearningSession[]>([]);
  const [badges, setBadges] = useState<Badge[]>([]);
  const [weeklyActivity, setWeeklyActivity] = useState<Array<{ date: string; sessions: number; duration: number }>>([]);
  const [streakData, setStreakData] = useState({ currentStreak: 0, longestStreak: 0 });

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = () => {
    setStats(getUserStats());
    setRecentSessions(getLearningHistory().slice(0, 10));
    setBadges(getBadges());
    setWeeklyActivity(getWeeklyActivity());
    setStreakData(getStreakData());
  };

  const getStyleName = (styleId: string) => {
    return LEARNING_STYLES.find(s => s.id === styleId)?.name || styleId;
  };

  const getLanguageName = (languageCode: string) => {
    return LANGUAGES.find(l => l.code === languageCode)?.name || languageCode;
  };

  const formatDuration = (minutes: number) => {
    if (minutes < 60) {
      return `${minutes}m`;
    }
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return `${hours}h ${remainingMinutes}m`;
  };

  const getWeekDay = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { weekday: 'short' });
  };

  if (!stats) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/4 mb-8"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 dark:bg-gray-700 rounded-xl"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Learning Dashboard
        </h1>
        <p className="text-gray-600 dark:text-gray-300">
          Track your progress and celebrate your achievements
        </p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {/* Total Sessions */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Total Sessions
              </p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {stats.totalSessions}
              </p>
            </div>
            <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-full">
              <BookOpen className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
        </div>

        {/* Total Duration */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Learning Time
              </p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {formatDuration(stats.totalDuration)}
              </p>
            </div>
            <div className="p-3 bg-green-100 dark:bg-green-900 rounded-full">
              <Clock className="w-6 h-6 text-green-600 dark:text-green-400" />
            </div>
          </div>
        </div>

        {/* Current Streak */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Current Streak
              </p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {streakData.currentStreak} days
              </p>
            </div>
            <div className="p-3 bg-orange-100 dark:bg-orange-900 rounded-full">
              <Target className="w-6 h-6 text-orange-600 dark:text-orange-400" />
            </div>
          </div>
        </div>

        {/* Topics Learned */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Topics Learned
              </p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {stats.topicsLearned.length}
              </p>
            </div>
            <div className="p-3 bg-purple-100 dark:bg-purple-900 rounded-full">
              <TrendingUp className="w-6 h-6 text-purple-600 dark:text-purple-400" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Weekly Activity Chart */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Weekly Activity
          </h3>
          <div className="space-y-3">
            {weeklyActivity.map((day, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <span className="text-sm font-medium text-gray-600 dark:text-gray-400 w-8">
                    {getWeekDay(day.date)}
                  </span>
                  <div className="flex-1">
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div 
                        className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${Math.min((day.sessions / Math.max(...weeklyActivity.map(d => d.sessions), 1)) * 100, 100)}%` }}
                      />
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-medium text-gray-900 dark:text-white">
                    {day.sessions} sessions
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    {formatDuration(day.duration)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Sessions */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Recent Learning Sessions
          </h3>
          <div className="space-y-3 max-h-80 overflow-y-auto custom-scrollbar">
            {recentSessions.length > 0 ? (
              recentSessions.map((session) => (
                <div 
                  key={session.id}
                  className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg"
                >
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900 dark:text-white text-sm">
                      {session.topic}
                    </h4>
                    <div className="flex items-center space-x-2 text-xs text-gray-500 dark:text-gray-400 mt-1">
                      <span>{getStyleName(typeof session.style === 'string' ? session.style : session.style.id)}</span>
                      <span>•</span>
                      <span>{getLanguageName(typeof session.language === 'string' ? session.language : session.language.code)}</span>
                      <span>•</span>
                      <span>{formatDuration(session.duration)}</span>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      {new Date(session.timestamp).toLocaleDateString()}
                    </span>
                    {session.audioUrl && (
                      <button className="p-1 text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300">
                        <Play className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                <BookOpen className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No learning sessions yet. Start learning to see your progress!</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Badges Section */}
      <div className="mt-8">
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Achievement Badges
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {badges.map((badge) => (
              <div 
                key={badge.id}
                className={`
                  p-4 rounded-lg border-2 text-center transition-all duration-200
                  ${badge.unlocked 
                    ? 'border-yellow-400 bg-yellow-50 dark:bg-yellow-900/20' 
                    : 'border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700 opacity-60'
                  }
                `}
              >
                <div className={`text-3xl mb-2 ${badge.unlocked ? 'badge-unlocked' : 'badge-locked'}`}>
                  {badge.icon}
                </div>
                <h4 className="font-medium text-sm text-gray-900 dark:text-white mb-1">
                  {badge.name}
                </h4>
                <p className="text-xs text-gray-600 dark:text-gray-300 mb-2">
                  {badge.description}
                </p>
                <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-1.5">
                  <div 
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      badge.unlocked ? 'bg-yellow-400' : 'bg-blue-600'
                    }`}
                    style={{ width: `${Math.min((badge.progress / badge.maxProgress) * 100, 100)}%` }}
                  />
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  {badge.progress}/{badge.maxProgress}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Learning Insights */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Favorite Style */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Learning Preferences
          </h3>
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-600 dark:text-gray-400">Favorite Style</span>
                <span className="text-sm font-medium text-gray-900 dark:text-white">
                  {getStyleName(stats.favoriteStyle)}
                </span>
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-600 dark:text-gray-400">Languages Used</span>
                <span className="text-sm font-medium text-gray-900 dark:text-white">
                  {stats.languagesUsed.length}
                </span>
              </div>
              <div className="flex flex-wrap gap-1">
                {stats.languagesUsed.map((lang) => (
                  <span 
                    key={lang}
                    className="px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 text-xs rounded-full"
                  >
                    {getLanguageName(lang)}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Streak Info */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Learning Streak
          </h3>
          <div className="space-y-4">
            <div className="text-center">
              <div className="text-3xl font-bold text-orange-600 dark:text-orange-400 mb-1">
                🔥 {streakData.currentStreak}
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Current streak
              </p>
            </div>
            <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-gray-700">
              <span className="text-sm text-gray-600 dark:text-gray-400">Best streak</span>
              <span className="text-sm font-medium text-gray-900 dark:text-white">
                {streakData.longestStreak} days
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
