'use client';

import { useState, useEffect } from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2, CheckCircle, Clock, Loader2, FileText, Headphones } from 'lucide-react';
import { LearningSection, StructuredLearning } from '@/types';

interface StructuredLearningProps {
  structuredLearning: StructuredLearning;
  onSectionPlay: (sectionId: string) => void;
  currentPlayingSection?: string;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onSkipTime: (seconds: number) => void;
  currentTime: number;
  duration: number;
}

export default function StructuredLearningComponent({
  structuredLearning,
  onSectionPlay,
  currentPlayingSection,
  isPlaying,
  onTogglePlay,
  onSkipTime,
  currentTime,
  duration
}: StructuredLearningProps) {
  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const getStatusIcon = (section: LearningSection) => {
    switch (section.status) {
      case 'completed':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'generating':
        return <Loader2 className="h-5 w-5 text-orange-500 animate-spin" />;
      case 'error':
        return <div className="h-5 w-5 rounded-full bg-red-500 flex items-center justify-center">
          <span className="text-xs text-white">!</span>
        </div>;
      default:
        return <div className="h-5 w-5 rounded-full border-2 border-neutral-600" />;
    }
  };

  const getStatusText = (section: LearningSection) => {
    switch (section.status) {
      case 'completed':
        return 'READY';
      case 'generating':
        return 'GENERATING...';
      case 'error':
        return 'ERROR';
      default:
        return 'PENDING';
    }
  };

  const getProgressWidth = (section: LearningSection) => {
    if (section.status === 'completed') return '100%';
    if (section.status === 'generating') return `${section.progress}%`;
    return '0%';
  };

  return (
    <div className="space-y-6">
      {/* Course Header */}
      <div className="bg-neutral-800 border border-neutral-700 rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold text-orange-500 font-mono">{structuredLearning.topic.toUpperCase()}</h3>
          <div className="text-xs text-neutral-400 font-mono">
            {structuredLearning.completedSections}/{structuredLearning.sections.length} SECTIONS COMPLETE
          </div>
        </div>
        
        <div className="flex items-center gap-4 text-sm text-neutral-400 font-mono">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4" />
            <span>{structuredLearning.totalDuration} MIN TOTAL</span>
          </div>
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            <span>{structuredLearning.sections.length} SECTIONS</span>
          </div>
        </div>

        {/* Overall Progress */}
        <div className="mt-4">
          <div className="w-full bg-neutral-700 rounded-full h-2">
            <div 
              className="bg-orange-500 h-2 rounded-full transition-all duration-500" 
              style={{ width: `${(structuredLearning.completedSections / structuredLearning.sections.length) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* Sections List */}
      <div className="space-y-4">
        {structuredLearning.sections.map((section, index) => (
          <div 
            key={section.id}
            className={`bg-neutral-800 border rounded-lg p-6 transition-all ${
              currentPlayingSection === section.id 
                ? 'border-orange-500 bg-orange-500/5' 
                : 'border-neutral-700 hover:border-neutral-600'
            }`}
          >
            <div className="flex items-start gap-4">
              {/* Section Number & Status */}
              <div className="flex flex-col items-center gap-2 min-w-[60px]">
                <div className="text-2xl font-bold text-neutral-500 font-mono">
                  {String(index + 1).padStart(2, '0')}
                </div>
                {getStatusIcon(section)}
              </div>

              {/* Section Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h4 className="text-lg font-semibold text-white font-mono mb-1">
                      {section.title}
                    </h4>
                    <p className="text-sm text-neutral-400 mb-2">
                      {section.description}
                    </p>
                  </div>
                  <div className="text-xs text-neutral-500 font-mono ml-4">
                    {section.estimatedDuration} MIN
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mb-3">
                  <div className="w-full bg-neutral-700 rounded-full h-1">
                    <div 
                      className={`h-1 rounded-full transition-all duration-500 ${
                        section.status === 'completed' ? 'bg-green-500' :
                        section.status === 'generating' ? 'bg-orange-500' :
                        section.status === 'error' ? 'bg-red-500' : 'bg-neutral-600'
                      }`}
                      style={{ width: getProgressWidth(section) }}
                    />
                  </div>
                </div>

                {/* Status & Controls */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-mono px-2 py-1 rounded ${
                      section.status === 'completed' ? 'bg-green-500/20 text-green-500' :
                      section.status === 'generating' ? 'bg-orange-500/20 text-orange-500' :
                      section.status === 'error' ? 'bg-red-500/20 text-red-500' :
                      'bg-neutral-600/20 text-neutral-400'
                    }`}>
                      {getStatusText(section)}
                    </span>
                  </div>

                  {/* Play Controls */}
                  {section.status === 'completed' && section.audioUrl && (
                    <div className="flex items-center gap-2">
                      {currentPlayingSection === section.id && (
                        <div className="flex items-center gap-2 text-xs text-neutral-400 font-mono">
                          <span>{formatTime(currentTime)}</span>
                          <span>/</span>
                          <span>{formatTime(duration)}</span>
                        </div>
                      )}
                      
                      <button
                        onClick={() => onSectionPlay(section.id)}
                        className="p-2 bg-orange-500 hover:bg-orange-600 rounded-full transition-colors"
                      >
                        <Headphones className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Content Preview */}
                {section.content && section.status === 'completed' && (
                  <div className="mt-4 p-4 bg-neutral-900 border border-neutral-600 rounded text-sm text-neutral-300 leading-relaxed">
                    {section.content.substring(0, 200)}...
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Audio Player (when section is playing) */}
      {currentPlayingSection && (
        <div className="bg-neutral-800 border border-orange-500 rounded-lg p-6">
          <h4 className="text-lg font-semibold mb-4 text-orange-500 font-mono">AUDIO TRANSMISSION</h4>
          
          {/* Audio Controls */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => onSkipTime(-10)}
                className="p-2 hover:bg-neutral-700 rounded transition-colors"
              >
                <SkipBack className="h-5 w-5" />
              </button>
              <button
                onClick={onTogglePlay}
                className="p-3 bg-orange-500 hover:bg-orange-600 rounded-full transition-colors"
              >
                {isPlaying ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6" />}
              </button>
              <button
                onClick={() => onSkipTime(10)}
                className="p-2 hover:bg-neutral-700 rounded transition-colors"
              >
                <SkipForward className="h-5 w-5" />
              </button>
              <Volume2 className="h-5 w-5 text-neutral-400" />
            </div>

            <div className="flex items-center gap-4 text-sm text-neutral-400 font-mono">
              <span>{formatTime(currentTime)}</span>
              <span>/</span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
