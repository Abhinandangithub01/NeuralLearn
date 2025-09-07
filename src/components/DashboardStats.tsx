'use client';

import { useEffect, useState } from 'react';
import { Activity, Clock, Zap, Target, TrendingUp } from 'lucide-react';
import { getUserStatsNew } from '@/lib/storage';
import { UserStats } from '@/types';

interface DashboardStatsProps {
  theme: any; // Theme configuration object
}

export default function DashboardStats({ theme }: DashboardStatsProps) {
  const [stats, setStats] = useState<UserStats>({
    totalSessions: 0,
    totalDuration: 0,
    topicsLearned: [],
    currentStreak: 0,
    longestStreak: 0,
    favoriteStyle: 'Interactive',
    languagesUsed: [],
    lastActivity: 'Never'
  });

  const [currentTime, setCurrentTime] = useState<string>('');
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    const updateTime = () => {
      setCurrentTime(new Date().toLocaleString());
    };
    
    updateTime();
    const interval = setInterval(updateTime, 60000); // Update every minute
    
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const userStats = getUserStatsNew();
    setStats(userStats);
  }, []);

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className={`text-2xl font-bold ${theme.primaryText} tracking-wide ${theme.fontFamily}`}>
          {theme.fontFamily === 'font-mono' ? 'NEURAL METRICS / OPERATIONAL STATUS' : 'Learning Dashboard'}
        </h2>
        <div className={`text-xs ${theme.secondaryText} ${theme.fontFamily}`}>
          {theme.fontFamily === 'font-mono' 
            ? `LAST UPDATE: ${isClient ? currentTime : '...'} UTC`
            : `Updated: ${isClient ? currentTime : '...'}`
          }
        </div>
      </div>

      {/* Primary Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Mission Count */}
        <div className={`${theme.cardBg} border ${theme.border} rounded-lg p-6 ${theme.fontFamily === 'font-mono' ? '' : 'shadow-sm'}`}>
          <div className="flex items-center justify-between mb-4">
            <Target className={`h-8 w-8 ${theme.primaryText}`} />
            <div className={`text-xs ${theme.secondaryText} ${theme.fontFamily}`}>
              {theme.fontFamily === 'font-mono' ? 'MISSIONS' : 'Sessions'}
            </div>
          </div>
          <div className={`text-3xl font-bold ${theme.whiteText} ${theme.fontFamily}`}>{stats.totalSessions}</div>
          <div className={`text-sm ${theme.secondaryText} ${theme.fontFamily}`}>
            {theme.fontFamily === 'font-mono' ? 'COMPLETED' : 'Completed'}
          </div>
          <div className="mt-2">
            <div className={`w-full ${theme.fontFamily === 'font-mono' ? 'bg-neutral-700' : 'bg-gray-200'} rounded-full h-1`}>
              <div 
                className={`${theme.fontFamily === 'font-mono' ? 'bg-orange-500' : 'bg-green-500'} h-1 rounded-full transition-all duration-500`} 
                style={{ width: `${Math.min(100, (stats.totalSessions / 50) * 100)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Operation Time */}
        <div className={`${theme.cardBg} border ${theme.border} rounded-lg p-6 ${theme.fontFamily === 'font-mono' ? '' : 'shadow-sm'}`}>
          <div className="flex items-center justify-between mb-4">
            <Clock className={`h-8 w-8 ${theme.primaryText}`} />
            <div className={`text-xs ${theme.secondaryText} ${theme.fontFamily}`}>
              {theme.fontFamily === 'font-mono' ? 'TIME' : 'Duration'}
            </div>
          </div>
          <div className={`text-3xl font-bold ${theme.whiteText} ${theme.fontFamily}`}>{formatDuration(stats.totalDuration)}</div>
          <div className={`text-sm ${theme.secondaryText} ${theme.fontFamily}`}>
            {theme.fontFamily === 'font-mono' ? 'OPERATIONAL' : 'Total time'}
          </div>
          <div className="mt-2">
            <div className={`w-full ${theme.fontFamily === 'font-mono' ? 'bg-neutral-700' : 'bg-gray-200'} rounded-full h-1`}>
              <div 
                className={`${theme.fontFamily === 'font-mono' ? 'bg-orange-500' : 'bg-green-500'} h-1 rounded-full transition-all duration-500`} 
                style={{ width: `${Math.min(100, (stats.totalDuration / 1000) * 100)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Streak Counter */}
        <div className={`${theme.cardBg} border ${theme.border} rounded-lg p-6 ${theme.fontFamily === 'font-mono' ? '' : 'shadow-sm'}`}>
          <div className="flex items-center justify-between mb-4">
            <Zap className={`h-8 w-8 ${theme.primaryText}`} />
            <div className={`text-xs ${theme.secondaryText} ${theme.fontFamily}`}>
              {theme.fontFamily === 'font-mono' ? 'STREAK' : 'Streak'}
            </div>
          </div>
          <div className={`text-3xl font-bold ${theme.whiteText} ${theme.fontFamily}`}>{stats.currentStreak}</div>
          <div className={`text-sm ${theme.secondaryText} ${theme.fontFamily}`}>
            {theme.fontFamily === 'font-mono' ? 'DAYS ACTIVE' : 'Days active'}
          </div>
          <div className="mt-2 flex items-center gap-1">
            {[...Array(7)].map((_, i) => (
              <div
                key={i}
                className={`w-2 h-2 rounded-full ${
                  i < stats.currentStreak 
                    ? (theme.fontFamily === 'font-mono' ? 'bg-orange-500' : 'bg-green-500')
                    : (theme.fontFamily === 'font-mono' ? 'bg-neutral-700' : 'bg-gray-300')
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Secondary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Learning Intelligence */}
        <div className={`${theme.cardBg} border ${theme.border} rounded-lg p-6 ${theme.fontFamily === 'font-mono' ? '' : 'shadow-sm'}`}>
          <div className="flex items-center gap-3 mb-4">
            <Activity className={`h-6 w-6 ${theme.primaryText}`} />
            <h3 className={`text-lg font-semibold ${theme.primaryText} ${theme.fontFamily}`}>
              {theme.fontFamily === 'font-mono' ? 'LEARNING INTEL' : 'Learning Stats'}
            </h3>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className={`text-sm ${theme.secondaryText} ${theme.fontFamily}`}>
                {theme.fontFamily === 'font-mono' ? 'TOPICS MASTERED:' : 'Topics learned:'}
              </span>
              <span className={`${theme.whiteText} ${theme.fontFamily} font-bold`}>{stats.topicsLearned.length}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className={`text-sm ${theme.secondaryText} ${theme.fontFamily}`}>
                {theme.fontFamily === 'font-mono' ? 'PREFERRED PROTOCOL:' : 'Favorite style:'}
              </span>
              <span className={`${theme.primaryText} ${theme.fontFamily} text-sm`}>
                {theme.fontFamily === 'font-mono' ? stats.favoriteStyle.toUpperCase() : stats.favoriteStyle}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className={`text-sm ${theme.secondaryText} ${theme.fontFamily}`}>
                {theme.fontFamily === 'font-mono' ? 'LANGUAGES:' : 'Languages:'}
              </span>
              <span className={`${theme.whiteText} ${theme.fontFamily} font-bold`}>{stats.languagesUsed.length}</span>
            </div>
          </div>
        </div>

        {/* System Status */}
        <div className={`${theme.cardBg} border ${theme.border} rounded-lg p-6 ${theme.fontFamily === 'font-mono' ? '' : 'shadow-sm'}`}>
          <div className="flex items-center gap-3 mb-4">
            <TrendingUp className={`h-6 w-6 ${theme.primaryText}`} />
            <h3 className={`text-lg font-semibold ${theme.primaryText} ${theme.fontFamily}`}>
              {theme.fontFamily === 'font-mono' ? 'SYSTEM STATUS' : 'Progress'}
            </h3>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className={`text-sm ${theme.secondaryText} ${theme.fontFamily}`}>
                {theme.fontFamily === 'font-mono' ? 'LONGEST STREAK:' : 'Best streak:'}
              </span>
              <span className={`${theme.whiteText} ${theme.fontFamily} font-bold`}>
                {theme.fontFamily === 'font-mono' ? `${stats.longestStreak} DAYS` : `${stats.longestStreak} days`}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className={`text-sm ${theme.secondaryText} ${theme.fontFamily}`}>
                {theme.fontFamily === 'font-mono' ? 'LAST ACTIVITY:' : 'Last activity:'}
              </span>
              <span className={`text-green-500 ${theme.fontFamily} text-sm`}>
                {theme.fontFamily === 'font-mono' ? (stats.lastActivity || 'NEVER').toUpperCase() : (stats.lastActivity || 'Never')}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className={`text-green-500 ${theme.fontFamily} text-sm`}>
                {theme.fontFamily === 'font-mono' ? 'NEURAL LINK ACTIVE' : 'System online'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
