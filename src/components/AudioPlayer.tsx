'use client';

import { useState, useEffect, useRef } from 'react';
import { 
  Play, 
  Pause, 
  Square, 
  Volume2, 
  Download, 
  RotateCcw,
  Loader2,
  FileText,
  Mic
} from 'lucide-react';
import toast from 'react-hot-toast';
import { LearningStyle, Language } from '@/types';
import { generateContent, adaptToStyle } from '@/lib/gemini';
import { textToSpeech, revokeAudioUrl } from '@/lib/elevenlabs';
import { saveLearningSession } from '@/lib/storage';

interface AudioPlayerProps {
  content: string;
  audioUrl: string;
  isGenerating: boolean;
  topic: string;
  style: LearningStyle;
  language: Language;
  onContentGenerated: (content: string) => void;
  onAudioGenerated: (audioUrl: string) => void;
  onGeneratingChange: (isGenerating: boolean) => void;
}

// Cyberpunk theme configuration
const cyberpunkTheme = {
  // Backgrounds
  mainBg: 'bg-neutral-900',
  cardBg: 'bg-neutral-800',
  inputBg: 'bg-neutral-900',
  
  // Borders
  border: 'border-neutral-700',
  inputBorder: 'border-neutral-600',
  focusBorder: 'focus:border-orange-500',
  
  // Text colors
  primaryText: 'text-orange-400',
  secondaryText: 'text-neutral-400',
  bodyText: 'text-neutral-300',
  whiteText: 'text-white',
  
  // Buttons and interactive elements
  primaryButton: 'bg-orange-500 hover:bg-orange-600',
  secondaryButton: 'bg-neutral-700 hover:bg-neutral-600',
  
  // Fonts
  fontFamily: 'font-mono',
};

export default function AudioPlayer({
  content,
  audioUrl,
  isGenerating,
  topic,
  style,
  language,
  onContentGenerated,
  onAudioGenerated,
  onGeneratingChange
}: AudioPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [showContent, setShowContent] = useState(false);
  const [generationStep, setGenerationStep] = useState<'content' | 'adaptation' | 'audio' | 'complete'>('content');
  
  const audioRef = useRef<HTMLAudioElement>(null);
  const startTimeRef = useRef<number>(0);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleTimeUpdate = () => setCurrentTime(audio.currentTime);
    const handleDurationChange = () => setDuration(audio.duration);
    const handleEnded = () => {
      setIsPlaying(false);
      // Save completed session
      if (content && topic) {
        const sessionDuration = Math.round((Date.now() - startTimeRef.current) / 1000 / 60); // minutes
        saveLearningSession(
          topic,
          style.id,
          sessionDuration,
          language.code,
          content,
          audioUrl || ''
        );
        toast.success('Learning session completed! 🎉');
      }
    };

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('durationchange', handleDurationChange);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('durationchange', handleDurationChange);
      audio.removeEventListener('ended', handleEnded);
    };
  }, [content, topic, style, language, audioUrl]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
      audioRef.current.playbackRate = playbackRate;
    }
  }, [volume, playbackRate]);

  useEffect(() => {
    if (isGenerating && topic && topic.length >= 3) {
      generateLearningContent();
    }
  }, [isGenerating, topic]);

  const generateLearningContent = async () => {
    if (!topic || topic.length < 3) {
      toast.error('Please enter a valid topic');
      onGeneratingChange(false);
      return;
    }

    try {
      setGenerationStep('content');
      
      // Step 1: Generate base content
      toast.loading('Generating educational content...', { id: 'generation' });
      const baseContent = await generateContent(topic, language.name);

      setGenerationStep('adaptation');
      
      // Step 2: Adapt to learning style
      toast.loading('Adapting to your learning style...', { id: 'generation' });
      const adaptedContent = await adaptToStyle(
        baseContent,
        style,
        language.name
      );

      onContentGenerated(adaptedContent);
      setGenerationStep('audio');

      // Step 3: Convert to speech
      toast.loading('Converting to speech...', { id: 'generation' });
      const audio = await textToSpeech(adaptedContent, style.voiceSettings.voice);

      onAudioGenerated(audio);
      setGenerationStep('complete');
      startTimeRef.current = Date.now();
      
      toast.success('Content ready! Press play to start learning.', { id: 'generation' });
      
    } catch (error) {
      console.error('Generation error:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to generate content', { id: 'generation' });
    } finally {
      onGeneratingChange(false);
    }
  };

  const togglePlayPause = () => {
    const audio = audioRef.current;
    if (!audio || !audioUrl) return;

    if (isPlaying) {
      audio.pause();
    } else {
      audio.play();
      if (currentTime === 0) {
        startTimeRef.current = Date.now();
      }
    }
    setIsPlaying(!isPlaying);
  };

  const handleStop = () => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.pause();
    audio.currentTime = 0;
    setIsPlaying(false);
    setCurrentTime(0);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const audio = audioRef.current;
    if (!audio) return;

    const newTime = parseFloat(e.target.value);
    audio.currentTime = newTime;
    setCurrentTime(newTime);
  };

  const handleDownload = () => {
    if (!audioUrl) return;

    const link = document.createElement('a');
    link.href = audioUrl;
    link.download = `${topic.replace(/[^a-zA-Z0-9]/g, '_')}_${style.id}.mp3`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast.success('Audio download started!');
  };

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const getGenerationMessage = () => {
    switch (generationStep) {
      case 'content':
        return 'Generating educational content with AI...';
      case 'adaptation':
        return `Adapting content to ${style.name} style...`;
      case 'audio':
        return 'Converting to high-quality speech...';
      default:
        return 'Processing...';
    }
  };

  if (isGenerating) {
    return (
      <div className="text-center py-12">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 dark:bg-blue-900 rounded-full mb-4">
          <Loader2 className="w-8 h-8 text-blue-600 dark:text-blue-400 animate-spin" />
        </div>
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
          Creating Your Learning Experience
        </h3>
        <p className="text-gray-600 dark:text-gray-300 mb-4">
          {getGenerationMessage()}
        </p>
        <div className="w-full max-w-xs mx-auto bg-gray-200 dark:bg-gray-700 rounded-full h-2">
          <div 
            className="bg-blue-600 h-2 rounded-full transition-all duration-500"
            style={{ 
              width: generationStep === 'content' ? '33%' : 
                     generationStep === 'adaptation' ? '66%' : 
                     generationStep === 'audio' ? '90%' : '100%' 
            }}
          />
        </div>
      </div>
    );
  }

  if (!content && !audioUrl) {
    return (
      <div className="text-center py-8 text-gray-500 dark:text-gray-400">
        <Mic className="w-12 h-12 mx-auto mb-4 opacity-50" />
        <p>Enter a topic and click generate to create your learning content</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Audio Element */}
      {audioUrl && (
        <audio
          ref={audioRef}
          src={audioUrl}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
        />
      )}

      {/* Player Controls */}
      <div className={`bg-gradient-to-r from-neutral-900 to-neutral-900 dark:from-neutral-900/20 dark:to-neutral-900/20 rounded-xl p-6 ${cyberpunkTheme.mainBg}`}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-semibold text-orange-400 dark:text-orange-400">
              {topic}
            </h3>
            <p className="text-sm text-neutral-400 dark:text-neutral-400">
              {style.name} • {language.name}
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowContent(!showContent)}
              className="p-2 text-orange-400 hover:text-orange-500 dark:text-orange-400 dark:hover:text-orange-500 transition-colors"
              title="Toggle content view"
            >
              <FileText className="w-5 h-5" />
            </button>
            {audioUrl && (
              <button
                onClick={handleDownload}
                className="p-2 text-orange-400 hover:text-orange-500 dark:text-orange-400 dark:hover:text-orange-500 transition-colors"
                title="Download audio"
              >
                <Download className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>

        {/* Progress Bar */}
        {audioUrl && (
          <div className="mb-4">
            <input
              type="range"
              min="0"
              max={duration || 0}
              value={currentTime}
              onChange={handleSeek}
              className="w-full h-2 bg-neutral-200 dark:bg-neutral-700 rounded-lg appearance-none cursor-pointer slider"
            />
            <div className="flex justify-between text-xs text-neutral-400 dark:text-neutral-400 mt-1">
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>
        )}

        {/* Control Buttons */}
        <div className="flex items-center justify-center space-x-4 mb-4">
          <button
            onClick={handleStop}
            disabled={!audioUrl}
            className="p-3 bg-neutral-700 hover:bg-neutral-600 dark:bg-neutral-700 dark:hover:bg-neutral-600 rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Square className="w-5 h-5" />
          </button>
          
          <button
            onClick={togglePlayPause}
            disabled={!audioUrl}
            className="p-4 bg-orange-500 hover:bg-orange-600 text-white rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isPlaying ? (
              <Pause className="w-6 h-6" />
            ) : (
              <Play className="w-6 h-6" />
            )}
          </button>

          <button
            onClick={() => generateLearningContent()}
            disabled={!topic || topic.length < 3}
            className="p-3 bg-neutral-700 hover:bg-neutral-600 dark:bg-neutral-700 dark:hover:bg-neutral-600 rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            title="Regenerate content"
          >
            <RotateCcw className="w-5 h-5" />
          </button>
        </div>

        {/* Volume and Speed Controls */}
        {audioUrl && (
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Volume2 className="w-4 h-4 text-orange-400 dark:text-orange-400" />
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={volume}
                onChange={(e) => setVolume(parseFloat(e.target.value))}
                className="w-20 h-1 bg-neutral-200 dark:bg-neutral-700 rounded-lg appearance-none cursor-pointer"
              />
            </div>
            
            <div className="flex items-center space-x-2">
              <span className="text-sm text-neutral-400 dark:text-neutral-400">Speed:</span>
              <select
                value={playbackRate}
                onChange={(e) => setPlaybackRate(parseFloat(e.target.value))}
                className="text-sm bg-neutral-900 dark:bg-neutral-900 border border-neutral-600 dark:border-neutral-600 rounded px-2 py-1"
              >
                <option value={0.5}>0.5x</option>
                <option value={0.75}>0.75x</option>
                <option value={1}>1x</option>
                <option value={1.25}>1.25x</option>
                <option value={1.5}>1.5x</option>
                <option value={2}>2x</option>
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Content Display */}
      {showContent && content && (
        <div className="bg-neutral-800 dark:bg-neutral-800 rounded-xl p-6 border border-neutral-700 dark:border-neutral-700">
          <h4 className="font-medium text-orange-400 dark:text-orange-400 mb-3">
            Generated Content
          </h4>
          <div className="prose prose-sm dark:prose-invert max-w-none">
            <div className="whitespace-pre-wrap text-neutral-300 dark:text-neutral-300">
              {content}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
