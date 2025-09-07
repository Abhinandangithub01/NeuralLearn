'use client';

import { useEffect, useState } from 'react';
import { Activity, TrendingUp } from 'lucide-react';
import { getWeeklyActivity } from '@/lib/storage';

interface WeeklyData {
  date: string;
  sessions: number;
  duration: number;
}

interface WeeklyActivityProps {
  theme: any; // Theme configuration object
}

export default function WeeklyActivity({ theme }: WeeklyActivityProps) {
  const [weeklyData, setWeeklyData] = useState<WeeklyData[]>([]);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    const data = getWeeklyActivity();
    setWeeklyData(data);
  }, []);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const maxSessions = Math.max(...weeklyData.map(d => d.sessions), 1);
  const totalSessions = weeklyData.reduce((sum, d) => sum + d.sessions, 0);
  const averageSessions = totalSessions / 7;

  return (
    <div className={`${theme.cardBg} border ${theme.border} rounded-lg p-6 ${theme.fontFamily === 'font-mono' ? '' : 'shadow-sm'}`}>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Activity className={`h-6 w-6 ${theme.primaryText}`} />
          <h3 className={`text-lg font-semibold ${theme.primaryText} ${theme.fontFamily}`}>
            {theme.fontFamily === 'font-mono' ? 'MISSION ACTIVITY OVERVIEW' : 'Weekly Activity'}
          </h3>
        </div>
        <div className={`text-xs ${theme.secondaryText} ${theme.fontFamily}`}>
          {theme.fontFamily === 'font-mono' ? '7-DAY CYCLE' : 'Last 7 days'}
        </div>
      </div>

      {/* Activity Chart */}
      <div className="space-y-4">
        <div className="flex items-end justify-between h-32 px-2">
          {weeklyData.map((data, index) => {
            const height = maxSessions > 0 ? (data.sessions / maxSessions) * 100 : 0;
            const isToday = isClient && new Date().toDateString() === new Date(data.date).toDateString();
            
            return (
              <div key={index} className="flex flex-col items-center flex-1">
                <div className="relative w-full max-w-8 mx-1">
                  <div 
                    className={`w-full rounded-t transition-all duration-500 ${
                      data.sessions > 0 
                        ? isToday 
                          ? theme.fontFamily === 'font-mono'
                            ? 'bg-orange-500 shadow-lg shadow-orange-500/20'
                            : 'bg-green-500 shadow-lg shadow-green-500/20'
                          : theme.fontFamily === 'font-mono'
                            ? 'bg-orange-500/80 hover:bg-orange-500'
                            : 'bg-green-500/80 hover:bg-green-500'
                        : theme.fontFamily === 'font-mono' ? 'bg-neutral-700' : 'bg-gray-300'
                    }`}
                    style={{ 
                      height: `${Math.max(4, height)}%`,
                      minHeight: '4px'
                    }}
                  />
                  {/* Glow effect for active days */}
                  {data.sessions > 0 && (
                    <div 
                      className={`absolute inset-0 ${theme.fontFamily === 'font-mono' ? 'bg-orange-500/20' : 'bg-green-500/20'} rounded-t blur-sm -z-10`}
                      style={{ height: `${Math.max(4, height)}%` }}
                    />
                  )}
                </div>
                <div className="mt-2 text-center">
                  <div className={`text-xs ${theme.fontFamily} ${isToday ? `${theme.primaryText} font-bold` : theme.secondaryText}`}>
                    {new Date(data.date).toLocaleString('en-us', { weekday: 'short' })}
                  </div>
                  <div className={`text-xs ${theme.fontFamily} mt-1 ${data.sessions > 0 ? theme.whiteText : theme.secondaryText}`}>
                    {data.sessions}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Stats Grid */}
        <div className={`grid grid-cols-3 gap-4 pt-4 border-t ${theme.border}`}>
          <div className="text-center">
            <div className={`text-2xl font-bold ${theme.whiteText} ${theme.fontFamily}`}>{totalSessions}</div>
            <div className={`text-xs ${theme.secondaryText} ${theme.fontFamily}`}>
              {theme.fontFamily === 'font-mono' ? 'TOTAL MISSIONS' : 'Total Sessions'}
            </div>
          </div>
          <div className="text-center">
            <div className={`text-2xl font-bold ${theme.primaryText} ${theme.fontFamily}`}>{averageSessions.toFixed(1)}</div>
            <div className={`text-xs ${theme.secondaryText} ${theme.fontFamily}`}>
              {theme.fontFamily === 'font-mono' ? 'DAILY AVERAGE' : 'Daily Average'}
            </div>
          </div>
          <div className="text-center">
            <div className={`text-2xl font-bold ${theme.whiteText} ${theme.fontFamily}`}>{maxSessions}</div>
            <div className={`text-xs ${theme.secondaryText} ${theme.fontFamily}`}>
              {theme.fontFamily === 'font-mono' ? 'PEAK DAY' : 'Best Day'}
            </div>
          </div>
        </div>

        {/* Activity Status */}
        <div className={`flex items-center justify-between pt-4 border-t ${theme.border}`}>
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-green-500" />
            <span className={`text-sm text-green-500 ${theme.fontFamily}`}>
              {theme.fontFamily === 'font-mono'
                ? (totalSessions > 0 ? 'OPERATIONAL STATUS: ACTIVE' : 'OPERATIONAL STATUS: STANDBY')
                : (totalSessions > 0 ? 'Active this week' : 'No activity this week')
              }
            </span>
          </div>
          <div className="flex items-center gap-1">
            {weeklyData.map((data, index) => (
              <div
                key={index}
                className={`w-2 h-2 rounded-full ${
                  data.sessions > 0 
                    ? (theme.fontFamily === 'font-mono' ? 'bg-orange-500' : 'bg-green-500')
                    : (theme.fontFamily === 'font-mono' ? 'bg-neutral-700' : 'bg-gray-300')
                }`}
                title={`${new Date(data.date).toLocaleString('en-us', { weekday: 'short' })}: ${data.sessions} sessions`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
