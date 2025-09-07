'use client';

import { useEffect, useState } from 'react';
import { Clock, Play, Target, Radio, Calendar } from 'lucide-react';
import { getRecentSessions } from '@/lib/storage';
import { LearningSession } from '@/types';

export default function RecentSessions() {
  const [sessions, setSessions] = useState<LearningSession[]>([]);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    const recentSessions = getRecentSessions();
    setSessions(recentSessions);
  }, []);

  const formatDuration = (minutes: number) => {
    if (minutes < 60) {
      return `${minutes}m`;
    }
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  const formatTimestamp = (timestamp: Date) => {
    if (!isClient) return '...';

    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));

    if (diffInHours < 1) {
      return 'Just now';
    } else if (diffInHours < 24) {
      return `${diffInHours}h ago`;
    } else {
      const diffInDays = Math.floor(diffInHours / 24);
      return `${diffInDays}d ago`;
    }
  };

  const getStatusColor = (timestamp: Date) => {
    if (!isClient) return 'text-gray-500';

    const now = new Date().getTime();
    const timestampMs = new Date(timestamp).getTime();
    const diffInHours = (now - timestampMs) / (1000 * 60 * 60);

    if (diffInHours < 1) return 'text-green-500';
    if (diffInHours < 24) return 'text-yellow-500';
    return 'text-gray-500';
  };

  const handleNewSession = () => {
    // Dispatch custom event to navigate to command center
    const event = new CustomEvent('navigateToTab', {
      detail: { tab: 'command' }
    });
    window.dispatchEvent(event);
  };

  return (
    <div className="bg-neutral-800 border border-neutral-700 rounded-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Target className="h-6 w-6 text-orange-500" />
          <h3 className="text-lg font-semibold text-orange-500 font-mono">RECENT OPERATIONS</h3>
        </div>
        <button
          onClick={handleNewSession}
          className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded font-mono text-sm transition-colors flex items-center gap-2"
        >
          <Play className="h-4 w-4" />
          NEW MISSION
        </button>
      </div>

      <div className="space-y-4">
        {sessions.length === 0 ? (
          <div className="text-center py-8">
            <Target className="h-12 w-12 text-neutral-600 mx-auto mb-3" />
            <h4 className="text-lg font-semibold text-neutral-400 mb-2 font-mono">NO OPERATIONS LOGGED</h4>
            <p className="text-neutral-500 font-mono text-sm">Initialize your first tactical briefing</p>
            <button
              onClick={handleNewSession}
              className="mt-4 px-6 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded font-mono text-sm transition-colors"
            >
              START MISSION
            </button>
          </div>
        ) : (
          <>
            {sessions.map((session) => (
              <div
                key={session.id}
                className="bg-neutral-900 border border-neutral-600 rounded-lg p-4 hover:border-orange-500/30 transition-colors"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h4 className="font-semibold text-white font-mono text-sm mb-1">
                      MISSION: {session.topic.toUpperCase()}
                    </h4>
                    <div className="flex items-center gap-4 text-xs text-neutral-400 font-mono">
                      <div className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        <span className={getStatusColor(session.timestamp)}>
                          {formatTimestamp(session.timestamp)}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        <span>{formatDuration(session.duration)}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Radio className="h-3 w-3" />
                        <span>VOICE</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="text-xs px-2 py-1 bg-orange-500/20 text-orange-500 border border-orange-500/30 rounded font-mono">
                      {session.style.name?.toUpperCase() || 'UNKNOWN'}
                    </div>
                    <div className="text-xs px-2 py-1 bg-neutral-700 text-neutral-300 border border-neutral-600 rounded font-mono">
                      {session.language.name?.toUpperCase() || session.language.code?.toUpperCase() || 'UNKNOWN'}
                    </div>
                  </div>
                </div>

                <div className="text-xs text-neutral-400 font-mono leading-relaxed">
                  {session.content.substring(0, 120)}...
                </div>

                <div className="mt-3 pt-3 border-t border-neutral-700 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs text-neutral-500 font-mono">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    <span>MISSION COMPLETE</span>
                  </div>
                  <button className="text-xs text-orange-500 hover:text-orange-400 font-mono transition-colors">
                    REPLAY BRIEFING
                  </button>
                </div>
              </div>
            ))}

            {/* Session Summary */}
            <div className="mt-6 pt-4 border-t border-neutral-700">
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-lg font-bold text-white font-mono">{sessions.length}</div>
                  <div className="text-xs text-neutral-400 font-mono">TOTAL MISSIONS</div>
                </div>
                <div>
                  <div className="text-lg font-bold text-orange-500 font-mono">
                    {formatDuration(sessions.reduce((sum, s) => sum + s.duration, 0))}
                  </div>
                  <div className="text-xs text-neutral-400 font-mono">TOTAL TIME</div>
                </div>
                <div>
                  <div className="text-lg font-bold text-white font-mono">
                    {sessions.map(s => s.topic).filter((topic, index, arr) => arr.indexOf(topic) === index).length}
                  </div>
                  <div className="text-xs text-neutral-400 font-mono">UNIQUE TOPICS</div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
