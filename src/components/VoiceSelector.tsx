'use client';

import { useState, useEffect } from 'react';
import { ChevronDown, Volume2, Play, Loader2, Radio, Zap } from 'lucide-react';
import { VoiceOption } from '@/types';
import { getAvailableVoices, getVoicesByLanguage, refreshApiKey } from '@/lib/elevenlabs';

interface VoiceSelectorProps {
  selectedVoice: VoiceOption | null;
  onVoiceSelect: (voice: VoiceOption) => void;
  selectedLanguage?: string;
  disabled?: boolean;
  theme?: {
    primaryText: string;
    secondaryText: string;
    fontFamily: string;
    cardBg: string;
    inputBg: string;
    inputBorder: string;
    focusBorder: string;
    bodyText: string;
  };
}

export default function VoiceSelector({ 
  selectedVoice, 
  onVoiceSelect, 
  selectedLanguage,
  disabled = false,
  theme = {
    primaryText: 'text-orange-500',
    secondaryText: 'text-neutral-400',
    fontFamily: 'font-mono',
    cardBg: 'bg-neutral-700',
    inputBg: 'bg-neutral-900',
    inputBorder: 'border-neutral-600',
    focusBorder: 'border-orange-500',
    bodyText: 'text-white',
  }
}: VoiceSelectorProps) {
  const [voices, setVoices] = useState<VoiceOption[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [playingPreview, setPlayingPreview] = useState<string | null>(null);

  useEffect(() => {
    loadVoices();
  }, [selectedLanguage]);

  const loadVoices = async () => {
    setIsLoading(true);
    try {
      console.log('VoiceSelector: Starting to load voices...');
      
      // Refresh API key first to get latest from storage
      refreshApiKey();
      
      let availableVoices = await getAvailableVoices();
      if (selectedLanguage) {
        availableVoices = await getVoicesByLanguage(selectedLanguage);
      }
      console.log('VoiceSelector: Loaded voices:', availableVoices);
      setVoices(availableVoices);
      
      // Set default voice if none selected
      if (!selectedVoice && availableVoices.length > 0) {
        console.log('VoiceSelector: Setting default voice:', availableVoices[0]);
        onVoiceSelect(availableVoices[0]);
      }
    } catch (error) {
      console.error('VoiceSelector: Failed to load voices:', error);
      // Set empty array to show "no voices available" message
      setVoices([]);
    } finally {
      setIsLoading(false);
    }
  };

  // Method to refresh voices (can be called when API key is updated)
  const refreshVoices = () => {
    console.log('VoiceSelector: Refreshing voices...');
    loadVoices();
  };

  const handleVoiceSelect = (voice: VoiceOption) => {
    onVoiceSelect(voice);
    setIsOpen(false);
  };

  const playPreview = async (voice: VoiceOption) => {
    if (!voice.preview_url) return;
    
    setPlayingPreview(voice.voice_id);
    try {
      const audio = new Audio(voice.preview_url);
      audio.addEventListener('ended', () => setPlayingPreview(null));
      await audio.play();
    } catch (error) {
      console.error('Failed to play preview:', error);
      setPlayingPreview(null);
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category.toLowerCase()) {
      case 'conversational': return '💬';
      case 'professional': return '👔';
      case 'narrative': return '📖';
      case 'characters': return '🎭';
      case 'news': return '📰';
      default: return '🎤';
    }
  };

  const getCategoryColor = (category: string, isGamified: boolean = false) => {
    switch (category.toLowerCase()) {
      case 'conversational': return 'bg-blue-500/20 text-blue-500 border-blue-500/30';
      case 'professional': return 'bg-neutral-500/20 text-neutral-300 border-neutral-500/30';
      case 'narrative': return 'bg-purple-500/20 text-purple-500 border-purple-500/30';
      case 'characters': return 'bg-pink-500/20 text-pink-500 border-pink-500/30';
      case 'news': return 'bg-green-500/20 text-green-500 border-green-500/30';
      default: return 'bg-orange-500/20 text-orange-500 border-orange-500/30';
    }
  };

  return (
    <div className="relative">
      {/* Dropdown Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        disabled={disabled || isLoading}
        className={`
          w-full flex items-center justify-between px-3 py-2 ${theme.inputBg || 'bg-neutral-900'} border ${theme.inputBorder || 'border-neutral-600'} rounded ${theme.bodyText || 'text-white'} text-sm focus:${theme.focusBorder || 'border-orange-500'} focus:outline-none ${theme.fontFamily || 'font-mono'} transition-colors
          disabled:opacity-50 disabled:cursor-not-allowed
          ${isOpen ? (theme.primaryText === 'text-green-600' ? 'border-green-500' : 'border-orange-500') : (theme.primaryText === 'text-green-600' ? 'hover:border-green-300' : 'hover:border-neutral-500')}
        `}
      >
        <div className="flex items-center space-x-3 flex-1 min-w-0">
          {isLoading ? (
            <Loader2 className={`w-4 h-4 animate-spin ${theme.primaryText === 'text-green-600' ? 'text-green-500' : 'text-orange-500'}`} />
          ) : (
            <Radio className={`w-4 h-4 ${theme.primaryText === 'text-green-600' ? 'text-green-500' : 'text-orange-500'} flex-shrink-0`} />
          )}
          
          {selectedVoice ? (
            <div className="flex-1 min-w-0">
              <div className="flex items-center space-x-2">
                <span className={`font-medium truncate ${theme.bodyText || 'text-white'} ${theme.fontFamily || 'font-mono'}`}>
                  {theme.primaryText === 'text-green-600' ? selectedVoice.name : selectedVoice.name.toUpperCase()}
                </span>
                <span className={`px-2 py-0.5 text-xs rounded border ${theme.fontFamily || 'font-mono'} ${getCategoryColor(selectedVoice.category, theme.primaryText === 'text-green-600')}`}>
                  {theme.primaryText === 'text-green-600' ? selectedVoice.category : selectedVoice.category.toUpperCase()}
                </span>
              </div>
            </div>
          ) : (
            <span className={`${theme.secondaryText || 'text-neutral-400'} ${theme.fontFamily || 'font-mono'}`}>
              {isLoading ? (theme.primaryText === 'text-green-600' ? 'Loading voices...' : 'LOADING PROTOCOLS...') : (theme.primaryText === 'text-green-600' ? 'Select voice' : 'SELECT VOICE PROTOCOL')}
            </span>
          )}
        </div>
        
        <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''} ${theme.primaryText === 'text-green-600' ? 'text-green-500' : 'text-orange-500'}`} />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className={`absolute z-50 w-full mt-1 ${theme.cardBg || 'bg-neutral-800'} border ${theme.inputBorder || 'border-neutral-700'} rounded-lg shadow-lg max-h-80 overflow-y-auto ${theme.primaryText === 'text-green-600' ? 'gamified-scrollbar' : 'cyberpunk-scrollbar'}`}>
          {voices.length === 0 ? (
            <div className={`p-4 text-center ${theme.secondaryText || 'text-neutral-400'} ${theme.fontFamily || 'font-mono'}`}>
              {isLoading ? (theme.primaryText === 'text-green-600' ? 'Loading voices...' : 'LOADING VOICE PROTOCOLS...') : (theme.primaryText === 'text-green-600' ? 'No voices available' : 'NO PROTOCOLS AVAILABLE')}
            </div>
          ) : (
            <div className="py-1">
              {voices.map((voice) => (
                <div
                  key={voice.voice_id}
                  onClick={() => handleVoiceSelect(voice)}
                  className={`
                    w-full flex items-center justify-between p-3 text-left transition-colors cursor-pointer border-b ${theme.inputBorder || 'border-neutral-700'}/50 last:border-b-0
                    ${selectedVoice?.voice_id === voice.voice_id 
                      ? (theme.primaryText === 'text-green-600' ? 'bg-green-50 border-green-200' : 'bg-orange-500/10 border-orange-500/20')
                      : (theme.primaryText === 'text-green-600' ? 'hover:bg-green-50' : 'hover:bg-neutral-700')
                    }
                  `}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2 mb-1">
                      <span className={`font-medium ${theme.bodyText || 'text-white'} ${theme.fontFamily || 'font-mono'} text-sm`}>
                        {theme.primaryText === 'text-green-600' ? voice.name : voice.name.toUpperCase()}
                      </span>
                      <span className={`px-2 py-0.5 text-xs rounded border ${theme.fontFamily || 'font-mono'} ${getCategoryColor(voice.category, theme.primaryText === 'text-green-600')}`}>
                        {theme.primaryText === 'text-green-600' ? voice.category : voice.category.toUpperCase()}
                      </span>
                      {selectedVoice?.voice_id === voice.voice_id && (
                        <div className={`w-2 h-2 ${theme.primaryText === 'text-green-600' ? 'bg-green-500' : 'bg-orange-500'} rounded-full animate-pulse`}></div>
                      )}
                    </div>
                    <p className={`text-xs ${theme.secondaryText || 'text-neutral-400'} ${theme.fontFamily || 'font-mono'} leading-relaxed`}>
                      {voice.description}
                    </p>
                    <div className="flex items-center space-x-2 mt-2">
                      <span className={`text-xs ${theme.secondaryText || 'text-neutral-500'} ${theme.fontFamily || 'font-mono'}`}>
                        {theme.primaryText === 'text-green-600' ? 'Stability' : 'STABILITY'}: {Math.round(voice.settings.stability * 100)}%
                      </span>
                      <span className={`text-xs ${theme.secondaryText || 'text-neutral-600'}`}>•</span>
                      <span className={`text-xs ${theme.secondaryText || 'text-neutral-500'} ${theme.fontFamily || 'font-mono'}`}>
                        {theme.primaryText === 'text-green-600' ? 'Similarity' : 'SIMILARITY'}: {Math.round(voice.settings.similarity_boost * 100)}%
                      </span>
                    </div>
                  </div>
                  
                  {voice.preview_url && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        playPreview(voice);
                      }}
                      disabled={playingPreview === voice.voice_id}
                      className={`ml-2 p-2 ${theme.secondaryText || 'text-neutral-400'} hover:${theme.primaryText === 'text-green-600' ? 'text-green-500' : 'text-orange-500'} transition-colors disabled:animate-pulse ${theme.primaryText === 'text-green-600' ? 'bg-green-50 hover:bg-green-100' : 'bg-neutral-700 hover:bg-neutral-600'} rounded`}
                    >
                      <Play className="w-3 h-3" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Click outside to close */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-40" 
          onClick={() => setIsOpen(false)}
        />
      )}
    </div>
  );
}
