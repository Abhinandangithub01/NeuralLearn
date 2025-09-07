'use client';

import { useEffect, useState } from 'react';
import { Shield, Lock, CheckCircle, Target, Zap, Activity } from 'lucide-react';
import { getBadges } from '@/lib/storage';
import { Badge } from '@/types';

interface AchievementsBadgesProps {
  theme: any; // Theme configuration object
}

export default function AchievementsBadges({ theme }: AchievementsBadgesProps) {
  const [badges, setBadges] = useState<Badge[]>([]);

  useEffect(() => {
    const userBadges = getBadges();
    setBadges(userBadges);
  }, []);

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'legendary': return 'border-yellow-500/50 bg-yellow-500/10 text-yellow-500';
      case 'epic': return 'border-purple-500/50 bg-purple-500/10 text-purple-500';
      case 'rare': return 'border-blue-500/50 bg-blue-500/10 text-blue-500';
      default: return theme.fontFamily === 'font-mono' 
        ? 'border-neutral-500/50 bg-neutral-500/10 text-neutral-400'
        : 'border-gray-400/50 bg-gray-400/10 text-gray-500';
    }
  };

  const getProgressColor = (progress: number, maxProgress: number) => {
    const percentage = (progress / maxProgress) * 100;
    if (percentage >= 100) return 'bg-green-500';
    if (percentage >= 75) return theme.fontFamily === 'font-mono' ? 'bg-orange-500' : 'bg-green-400';
    if (percentage >= 50) return 'bg-yellow-500';
    return theme.fontFamily === 'font-mono' ? 'bg-neutral-500' : 'bg-gray-400';
  };

  const unlockedBadges = badges.filter(badge => badge.unlocked);
  const totalProgress = badges.reduce((sum, badge) => sum + (badge.progress / badge.maxProgress), 0);
  const overallProgress = (totalProgress / badges.length) * 100;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className={`text-2xl font-bold ${theme.primaryText} tracking-wide ${theme.fontFamily}`}>
          {theme.fontFamily === 'font-mono' ? 'ACHIEVEMENT PROTOCOLS / TACTICAL HONORS' : 'Achievements & Badges'}
        </h2>
        <div className={`text-xs ${theme.secondaryText} ${theme.fontFamily}`}>
          {theme.fontFamily === 'font-mono' 
            ? `CLEARANCE LEVEL: ${unlockedBadges.length}/${badges.length}`
            : `Unlocked: ${unlockedBadges.length}/${badges.length}`
          }
        </div>
      </div>

      {/* Achievement Overview */}
      <div className={`${theme.cardBg} border ${theme.border} rounded-lg p-6 ${theme.fontFamily === 'font-mono' ? '' : 'shadow-sm'}`}>
        <div className="flex items-center gap-3 mb-4">
          <Shield className={`h-6 w-6 ${theme.primaryText}`} />
          <h3 className={`text-lg font-semibold ${theme.primaryText} ${theme.fontFamily}`}>
            {theme.fontFamily === 'font-mono' ? 'OPERATIONAL SUMMARY' : 'Achievement Summary'}
          </h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className={`text-3xl font-bold ${theme.whiteText} ${theme.fontFamily}`}>{unlockedBadges.length}</div>
            <div className={`text-sm ${theme.secondaryText} ${theme.fontFamily}`}>
              {theme.fontFamily === 'font-mono' ? 'BADGES EARNED' : 'Badges Earned'}
            </div>
            <div className="mt-2">
              <div className={`w-full ${theme.fontFamily === 'font-mono' ? 'bg-neutral-700' : 'bg-gray-200'} rounded-full h-2`}>
                <div 
                  className={`${theme.fontFamily === 'font-mono' ? 'bg-orange-500' : 'bg-green-500'} h-2 rounded-full transition-all duration-500`} 
                  style={{ width: `${(unlockedBadges.length / badges.length) * 100}%` }}
                />
              </div>
            </div>
          </div>
          
          <div className="text-center">
            <div className={`text-3xl font-bold ${theme.primaryText} ${theme.fontFamily}`}>{overallProgress.toFixed(0)}%</div>
            <div className={`text-sm ${theme.secondaryText} ${theme.fontFamily}`}>
              {theme.fontFamily === 'font-mono' ? 'OVERALL PROGRESS' : 'Overall Progress'}
            </div>
            <div className="mt-2">
              <div className={`w-full ${theme.fontFamily === 'font-mono' ? 'bg-neutral-700' : 'bg-gray-200'} rounded-full h-2`}>
                <div 
                  className={`${theme.fontFamily === 'font-mono' ? 'bg-orange-500' : 'bg-green-500'} h-2 rounded-full transition-all duration-500`} 
                  style={{ width: `${overallProgress}%` }}
                />
              </div>
            </div>
          </div>
          
          <div className="text-center">
            <div className={`text-3xl font-bold ${theme.whiteText} ${theme.fontFamily}`}>{badges.length - unlockedBadges.length}</div>
            <div className={`text-sm ${theme.secondaryText} ${theme.fontFamily}`}>
              {theme.fontFamily === 'font-mono' ? 'PENDING UNLOCK' : 'Remaining'}
            </div>
            <div className="mt-2 flex justify-center">
              <Target className={`h-6 w-6 ${theme.secondaryText}`} />
            </div>
          </div>
        </div>
      </div>

      {/* Badge Categories */}
      {['Learning', 'Progress', 'Special'].map((category) => {
        const categoryBadges = badges.filter(badge => badge.category === category);
        if (categoryBadges.length === 0) return null;

        return (
          <div key={category} className={`${theme.cardBg} border ${theme.border} rounded-lg p-6 ${theme.fontFamily === 'font-mono' ? '' : 'shadow-sm'}`}>
            <div className="flex items-center gap-3 mb-4">
              <Activity className={`h-5 w-5 ${theme.primaryText}`} />
              <h3 className={`text-lg font-semibold ${theme.primaryText} ${theme.fontFamily}`}>
                {theme.fontFamily === 'font-mono' ? `${category.toUpperCase()} PROTOCOLS` : `${category} Badges`}
              </h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {categoryBadges.map((badge) => (
                <div
                  key={badge.id}
                  className={`relative p-4 rounded-lg border transition-all duration-300 ${
                    badge.unlocked
                      ? theme.fontFamily === 'font-mono'
                        ? 'bg-neutral-700 border-orange-500/30 hover:border-orange-500/50'
                        : `${theme.cardBg} border-green-300 hover:border-green-400 shadow-sm hover:shadow-md`
                      : theme.fontFamily === 'font-mono'
                        ? 'bg-neutral-900 border-neutral-600 hover:border-neutral-500'
                        : `${theme.inputBg} ${theme.inputBorder} hover:border-gray-400`
                  }`}
                >
                  {/* Badge Header */}
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div className={`text-2xl ${badge.unlocked ? 'grayscale-0' : 'grayscale opacity-50'}`}>
                        {badge.icon}
                      </div>
                      <div className="flex-1">
                        <h4 className={`font-semibold ${theme.fontFamily} text-sm ${
                          badge.unlocked ? theme.whiteText : theme.secondaryText
                        }`}>
                          {theme.fontFamily === 'font-mono' ? badge.name.toUpperCase() : badge.name}
                        </h4>
                        <div className={`text-xs px-2 py-1 rounded border ${getRarityColor(badge.rarity)} ${theme.fontFamily}`}>
                          {theme.fontFamily === 'font-mono' ? badge.rarity.toUpperCase() : badge.rarity}
                        </div>
                      </div>
                    </div>
                    
                    {badge.unlocked ? (
                      <CheckCircle className="h-5 w-5 text-green-500" />
                    ) : (
                      <Lock className={`h-5 w-5 ${theme.secondaryText}`} />
                    )}
                  </div>

                  {/* Badge Description */}
                  <p className={`text-xs mb-3 ${theme.fontFamily} ${
                    badge.unlocked ? theme.bodyText : theme.secondaryText
                  }`}>
                    {badge.description}
                  </p>

                  {/* Progress Bar */}
                  {!badge.unlocked && (
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className={`text-xs ${theme.secondaryText} ${theme.fontFamily}`}>
                          {theme.fontFamily === 'font-mono' ? 'PROGRESS:' : 'Progress:'}
                        </span>
                        <span className={`text-xs ${theme.whiteText} ${theme.fontFamily}`}>
                          {badge.progress}/{badge.maxProgress}
                        </span>
                      </div>
                      <div className={`w-full ${theme.fontFamily === 'font-mono' ? 'bg-neutral-700' : 'bg-gray-200'} rounded-full h-2`}>
                        <div 
                          className={`h-2 rounded-full transition-all duration-500 ${
                            getProgressColor(badge.progress, badge.maxProgress)
                          }`}
                          style={{ width: `${(badge.progress / badge.maxProgress) * 100}%` }}
                        />
                      </div>
                      <div className={`text-xs ${theme.secondaryText} ${theme.fontFamily}`}>
                        {theme.fontFamily === 'font-mono' 
                          ? `${Math.round((badge.progress / badge.maxProgress) * 100)}% COMPLETE`
                          : `${Math.round((badge.progress / badge.maxProgress) * 100)}% complete`
                        }
                      </div>
                    </div>
                  )}

                  {/* Unlocked Status */}
                  {badge.unlocked && (
                    <div className="flex items-center gap-2 text-green-500">
                      <Zap className="h-4 w-4" />
                      <span className={`text-xs ${theme.fontFamily} font-bold`}>
                        {theme.fontFamily === 'font-mono' ? 'PROTOCOL ACTIVE' : 'Unlocked'}
                      </span>
                    </div>
                  )}

                  {/* Glow effect for unlocked badges */}
                  {badge.unlocked && (
                    <div className={`absolute inset-0 ${theme.fontFamily === 'font-mono' ? 'bg-orange-500/5' : 'bg-green-500/5'} rounded-lg pointer-events-none`} />
                  )}
                </div>
              ))}
            </div>
          </div>
        );
      })}

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {['common', 'rare', 'epic', 'legendary'].map((rarity) => {
          const rarityBadges = badges.filter(badge => badge.rarity === rarity);
          const unlockedCount = rarityBadges.filter(badge => badge.unlocked).length;
          
          return (
            <div key={rarity} className={`${theme.cardBg} border ${theme.border} rounded-lg p-4 text-center ${theme.fontFamily === 'font-mono' ? '' : 'shadow-sm'}`}>
              <div className={`text-2xl font-bold ${theme.fontFamily} ${getRarityColor(rarity).split(' ')[2]}`}>
                {unlockedCount}
              </div>
              <div className={`text-xs ${theme.secondaryText} ${theme.fontFamily}`}>
                {theme.fontFamily === 'font-mono' ? rarity.toUpperCase() : rarity}
              </div>
              <div className={`text-xs ${theme.secondaryText} ${theme.fontFamily}`}>
                {unlockedCount}/{rarityBadges.length}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
