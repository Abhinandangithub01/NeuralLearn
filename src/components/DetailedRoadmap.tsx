'use client';

import { useState } from 'react';
import { VoiceOption } from '@/types';

interface DetailedRoadmapProps {
  roadmapId: string;
  roadmapType: 'role' | 'skill';
  onBack: () => void;
  selectedVoice: VoiceOption | null;
  onVoiceSelect: (voice: VoiceOption) => void;
  selectedLanguage: string;
  theme: any;
}

export default function DetailedRoadmap({ roadmapId, roadmapType, onBack, selectedVoice, onVoiceSelect, selectedLanguage, theme }: DetailedRoadmapProps) {
  return (
    <div className="flex gap-4">
      <button
        className={`flex-1 p-4 rounded-lg border-2 text-left transition-all ${
          theme.fontFamily === 'font-mono' 
            ? 'border-orange-500/50 bg-orange-500/10 hover:bg-orange-500/20 hover:border-orange-500' 
            : 'border-green-300 bg-green-50 hover:bg-green-100 hover:border-green-400'
        } hover:shadow-lg`}
      >
        <h3 className={`font-semibold ${theme.bodyText} ${theme.fontFamily}`}>
          Product Manager
        </h3>
      </button>
      
      <button
        className={`flex-1 p-4 rounded-lg border-2 text-left transition-all ${
          theme.fontFamily === 'font-mono' 
            ? 'border-orange-500/50 bg-orange-500/10 hover:bg-orange-500/20 hover:border-orange-500' 
            : 'border-green-300 bg-green-50 hover:bg-green-100 hover:border-green-400'
        } hover:shadow-lg`}
      >
        <h3 className={`font-semibold ${theme.bodyText} ${theme.fontFamily}`}>
          QA
        </h3>
      </button>
    </div>
  );
}
