'use client';

import { useState, useEffect, useRef } from 'react';
import { 
  Search, 
  Play, 
  Pause, 
  SkipBack, 
  SkipForward, 
  Volume2, 
  Mic, 
  Sparkles, 
  Loader2, 
  Monitor, 
  Users, 
  Shield, 
  Activity, 
  Settings, 
  Target, 
  Zap, 
  Radio, 
  Newspaper, 
  Brain, 
  BarChart3 
} from 'lucide-react';
import { toast, Toaster } from 'react-hot-toast';
import Sidebar from './Sidebar';
import DashboardStats from './DashboardStats';
import WeeklyActivity from './WeeklyActivity';
import AchievementsBadges from './AchievementsBadges';
import RecentSessions from './RecentSessions';

// Import existing components for voice functionality
import VoiceSelector from './VoiceSelector';
import { LEARNING_STYLES, LANGUAGES } from '@/utils/constants';
import { LearningStyle, Language, VoiceOption } from '@/types';
import { generateContent, adaptToStyle, generateStructuredLearning, generateSectionContent } from '@/lib/gemini';
import { textToSpeech } from '@/lib/elevenlabs';
import { saveLearningSession, getUserStatsNew, saveSettings } from '@/lib/storage';
import { LearningSection, StructuredLearning } from '@/types';
import AudioPlayer from './AudioPlayer';
import StructuredLearningComponent from './StructuredLearning';
import NewsSection from './NewsSection';
import CareerRoadmap from './CareerRoadmap';
import RoadmapCategories from './RoadmapCategories';
import ApiKeySettings from './ApiKeySettings';

interface MainLayoutProps {
  children?: React.ReactNode;
}

// Theme configuration object
const getThemeConfig = (theme: 'cyberpunk' | 'gamified', activeTab: string) => {
  if (theme === 'cyberpunk') {
    return {
      // Backgrounds
      mainBg: 'bg-neutral-900',
      sidebarBg: 'bg-neutral-800',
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
      activeTab: 'bg-orange-500/20 text-orange-500 border-orange-500/30',
      hoverTab: 'hover:bg-neutral-700 hover:text-white',
      
      // Fonts
      fontFamily: 'font-mono',
      
      // Logo and branding
      logoIcon: Brain,
      logoText: 'NEURAL LEARN',
      logoSubtext: 'Learn in your way',
      
      // Navigation labels
      learningLabel: 'LEARNING CENTER',
      newsLabel: 'NEWS CENTER',
      metricsLabel: 'NEURAL METRICS',
      roadmapLabel: 'CAREER ROADMAP',
      settingsLabel: 'SETTINGS',
      
      // Content headers
      mainHeader: activeTab === 'learning' ? 'Learning Dashboard' :
                  activeTab === 'news' ? 'News Dashboard' :
                  activeTab === 'metrics' ? 'Neural Metrics' :
                  activeTab === 'roadmap' ? 'Career Roadmap' :
                  activeTab === 'settings' ? 'Settings' : 'Dashboard',
      
      // Form labels
      objectiveLabel: 'MISSION OBJECTIVE',
      protocolLabel: 'LEARNING PROTOCOL:',
      voiceLabel: 'VOICE PROTOCOL:',
      statusLabel: 'ACTIVE STATUS:',
      briefingHeader: 'TACTICAL BRIEFING GENERATOR',
      outputHeader: 'TACTICAL BRIEFING OUTPUT',
      
      // Button text
      generateButton: 'DEPLOY TACTICAL BRIEFING',
      structuredButton: 'DEPLOY STRUCTURED LEARNING',
      generatingText: 'GENERATING...',
      
      // Settings
      settingsHeader: 'SYSTEM CONFIGURATION',
      settingsSubtext: 'Configure neural learning parameters and system preferences',
      themeLabel: 'THEME PROTOCOL',
      themeSubtext: 'VISUAL INTERFACE MODE:',
      languageLabel: 'LANGUAGE MATRIX',
      languageSubtext: 'DEFAULT LANGUAGE PROTOCOL:'
    };
  } else {
    return {
      // Backgrounds
      mainBg: 'bg-white',
      sidebarBg: 'bg-green-50',
      cardBg: 'bg-white',
      inputBg: 'bg-white',
      
      // Borders
      border: 'border-green-200',
      inputBorder: 'border-green-300',
      focusBorder: 'focus:border-green-500',
      
      // Text colors
      primaryText: 'text-green-600',
      secondaryText: 'text-gray-600',
      bodyText: 'text-gray-800',
      whiteText: 'text-gray-900',
      
      // Buttons and interactive elements
      primaryButton: 'bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700',
      activeTab: 'bg-green-100 text-green-700 border-green-300',
      hoverTab: 'hover:bg-green-50 hover:text-green-600',
      
      // Fonts
      fontFamily: 'font-sans',
      
      // Logo and branding
      logoIcon: () => (
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-green-400 to-green-600"></div>
      ),
      logoText: 'Neural Learn',
      logoSubtext: 'Learn smarter, not harder',
      
      // Navigation labels
      learningLabel: 'Learning Center',
      newsLabel: 'News Center',
      metricsLabel: 'Dashboard',
      roadmapLabel: 'Career Roadmap',
      settingsLabel: 'Settings',
      
      // Content headers
      mainHeader: activeTab === 'learning' ? 'Learning Dashboard' :
                  activeTab === 'news' ? 'News Dashboard' :
                  activeTab === 'metrics' ? 'Neural Metrics' :
                  activeTab === 'roadmap' ? 'Career Roadmap' :
                  activeTab === 'settings' ? 'Settings' : 'Dashboard',
      
      // Form labels
      objectiveLabel: 'Learning Topic',
      protocolLabel: 'Learning Style:',
      voiceLabel: 'Voice:',
      statusLabel: 'Learning Mode:',
      briefingHeader: 'Learning Briefing Generator',
      outputHeader: 'Generated Content',
      
      // Button text
      generateButton: 'Generate Content',
      structuredButton: 'Start Structured Learning',
      generatingText: 'Generating...',
      
      // Settings
      settingsHeader: 'Settings',
      settingsSubtext: 'Customize your learning experience',
      themeLabel: 'Theme Selection',
      themeSubtext: 'Choose your theme:',
      languageLabel: 'Language Settings',
      languageSubtext: 'Default Language:'
    };
  }
};

export default function MainLayout({ children }: MainLayoutProps) {
  const [theme, setTheme] = useState<'cyberpunk' | 'gamified'>('cyberpunk');
  const [activeTab, setActiveTab] = useState('learning');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStyle, setSelectedStyle] = useState<LearningStyle>(LEARNING_STYLES[0]);
  const [selectedLanguage, setSelectedLanguage] = useState<Language>(LANGUAGES[0]);
  const [selectedVoice, setSelectedVoice] = useState<VoiceOption | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedContent, setGeneratedContent] = useState<string>('');
  const [audioUrl, setAudioUrl] = useState<string>('');
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [structuredLearning, setStructuredLearning] = useState<StructuredLearning | null>(null);
  const [currentPlayingSection, setCurrentPlayingSection] = useState<string | undefined>(undefined);
  const [isStructuredMode, setIsStructuredMode] = useState(false);
  const [isSavingSettings, setIsSavingSettings] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const [currentTimestamp, setCurrentTimestamp] = useState('');
  const [roadmapCategory, setRoadmapCategory] = useState<string | null>(null);
  const [selectedRoadmapId, setSelectedRoadmapId] = useState<string | null>(null);
  const [roadmapType, setRoadmapType] = useState<'role' | 'skill' | null>(null);

  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    setIsClient(true);
    setCurrentTimestamp(new Date().toLocaleString('en-US', { 
      timeZone: 'UTC',
      year: 'numeric',
      month: '2-digit', 
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    }));
  }, []);

  // Get theme configuration
  const themeConfig = getThemeConfig(theme, activeTab);
  const LogoIcon = themeConfig.logoIcon;

  // Audio element ref for structured learning
  // const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (audioRef.current) {
      const audio = audioRef.current;
      
      const updateTime = () => setCurrentTime(audio.currentTime);
      const updateDuration = () => setDuration(audio.duration);
      const handleEnded = () => {
        setIsPlaying(false);
        setCurrentPlayingSection(undefined);
      };

      audio.addEventListener('timeupdate', updateTime);
      audio.addEventListener('loadedmetadata', updateDuration);
      audio.addEventListener('ended', handleEnded);

      return () => {
        audio.removeEventListener('timeupdate', updateTime);
        audio.removeEventListener('loadedmetadata', updateDuration);
        audio.removeEventListener('ended', handleEnded);
      };
    }
  }, [currentPlayingSection]);

  useEffect(() => {
    // Force body class update and ensure it takes effect
    const updateBodyClass = () => {
      document.body.className = '';
      setTimeout(() => {
        document.body.className = theme === 'gamified' ? 'gamified-theme' : 'cyberpunk-theme';
      }, 10);
    };
    
    updateBodyClass();
    
    // Cleanup on unmount
    return () => {
      document.body.className = '';
    };
  }, [theme]);

  const generateStructuredContent = async () => {
    if (!searchQuery.trim()) {
      toast.error('ENTER TACTICAL OBJECTIVE TO PROCEED');
      return;
    }
    if (!selectedVoice) {
      toast.error('SELECT VOICE PROTOCOL');
      return;
    }

    setIsGenerating(true);
    setIsStructuredMode(true);
    
    try {
      toast.loading('INITIALIZING STRUCTURED LEARNING PROTOCOL...', { id: 'structured-gen' });

      // Step 1: Generate learning structure
      const learningStructure = await generateStructuredLearning(searchQuery, selectedLanguage.code);
      
      const newStructuredLearning: StructuredLearning = {
        id: `learning_${Date.now()}`,
        topic: searchQuery,
        sections: learningStructure.sections.map(section => ({
          ...section,
          status: 'pending' as const,
          progress: 0
        })),
        totalDuration: learningStructure.totalDuration,
        completedSections: 0,
        currentSection: 0,
        status: 'generating',
        createdAt: new Date()
      };

      setStructuredLearning(newStructuredLearning);
      toast.success('LEARNING STRUCTURE INITIALIZED', { id: 'structured-gen' });

      // Step 2: Generate content for each section sequentially
      for (let i = 0; i < newStructuredLearning.sections.length; i++) {
        const section = newStructuredLearning.sections[i];
        
        // Update section status to generating
        setStructuredLearning(prev => {
          if (!prev) return prev;
          const updated = { ...prev };
          updated.sections[i] = { ...section, status: 'generating', progress: 0 };
          return updated;
        });

        toast.loading(`GENERATING SECTION ${i + 1}: ${section.title.toUpperCase()}...`, { 
          id: `section-${i}` 
        });

        try {
          // Generate content
          const content = await generateSectionContent(
            searchQuery,
            section.title,
            section.description,
            selectedLanguage.code
          );

          // Update progress to 50%
          setStructuredLearning(prev => {
            if (!prev) return prev;
            const updated = { ...prev };
            updated.sections[i] = { ...section, status: 'generating', progress: 50, content };
            return updated;
          });

          // Generate audio
          const audioResponse = await textToSpeech(content, selectedVoice.voice_id);
          
          // Update section as completed
          setStructuredLearning(prev => {
            if (!prev) return prev;
            const updated = { ...prev };
            updated.sections[i] = { 
              ...section, 
              status: 'completed', 
              progress: 100, 
              content,
              audioUrl: audioResponse,
              transcription: content
            };
            updated.completedSections = updated.sections.filter(s => s.status === 'completed').length;
            return updated;
          });

          toast.success(`SECTION ${i + 1} READY FOR DEPLOYMENT`, { id: `section-${i}` });

        } catch (error) {
          console.error(`Error generating section ${i + 1}:`, error);
          
          setStructuredLearning(prev => {
            if (!prev) return prev;
            const updated = { ...prev };
            updated.sections[i] = { ...section, status: 'error', progress: 0 };
            return updated;
          });

          toast.error(`SECTION ${i + 1} GENERATION FAILED`, { id: `section-${i}` });
        }
      }

      // Mark structured learning as ready
      setStructuredLearning(prev => {
        if (!prev) return prev;
        return { ...prev, status: 'ready' };
      });

      toast.success('ALL SECTIONS GENERATED - READY FOR TACTICAL DEPLOYMENT');

    } catch (error) {
      console.error('Error generating structured learning:', error);
      toast.error('STRUCTURED LEARNING GENERATION FAILED');
      setIsStructuredMode(false);
      setStructuredLearning(null);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerate = async () => {
    if (isStructuredMode) {
      await generateStructuredContent();
      return;
    }

    // Original single content generation logic
    if (!searchQuery.trim()) {
      toast.error('ENTER TACTICAL OBJECTIVE TO PROCEED');
      return;
    }
    if (!selectedVoice) {
      toast.error('SELECT VOICE PROTOCOL');
      return;
    }

    setIsGenerating(true);
    
    try {
      toast.loading('GENERATING TACTICAL BRIEFING...', { id: 'content-gen' });
      
      const content = await generateContent(searchQuery, selectedLanguage.code);
      const styledContent = await adaptToStyle(content, selectedStyle);
      
      setGeneratedContent(styledContent);
      toast.success('CONTENT GENERATED', { id: 'content-gen' });
      
      toast.loading('SYNTHESIZING AUDIO TRANSMISSION...', { id: 'audio-gen' });
      const audioResponse = await textToSpeech(styledContent, selectedVoice.voice_id);
      
      setAudioUrl(audioResponse);
      toast.success('AUDIO READY FOR DEPLOYMENT', { id: 'audio-gen' });
      
      await saveLearningSession(
        searchQuery,
        selectedStyle.id,
        0,
        selectedLanguage.code,
        styledContent,
        audioResponse
      );
      
    } catch (error) {
      console.error('Generation error:', error);
      toast.error('GENERATION PROTOCOL FAILED');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSectionPlay = (sectionId: string) => {
    if (!structuredLearning) return;
    
    const section = structuredLearning.sections.find(s => s.id === sectionId);
    if (!section || !section.audioUrl) return;

    if (currentPlayingSection === sectionId) {
      // Toggle play/pause for current section
      if (audioRef.current) {
        if (isPlaying) {
          audioRef.current.pause();
          setIsPlaying(false);
        } else {
          audioRef.current.play();
          setIsPlaying(true);
        }
      }
    } else {
      // Play new section
      setCurrentPlayingSection(sectionId);
      if (audioRef.current) {
        audioRef.current.src = section.audioUrl;
        audioRef.current.play();
        setIsPlaying(true);
      }
    }
  };

  const handleTogglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        audioRef.current.play();
        setIsPlaying(true);
      }
    }
  };

  const handleSkipTime = (seconds: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = Math.max(0, Math.min(audioRef.current.duration, audioRef.current.currentTime + seconds));
    }
  };

  const handleSaveSettings = async () => {
    setIsSavingSettings(true);
    try {
      await saveSettings({
        theme,
        language: selectedLanguage.code,
        darkMode: false
      });
      toast.success('Settings saved successfully!');
    } catch (error) {
      console.error('Error saving settings:', error);
      toast.error('Failed to save settings');
    } finally {
      setIsSavingSettings(false);
    }
  };

  const handleRoadmapSelect = (roadmapId: string, roadmapType: 'role' | 'skill') => {
    setSelectedRoadmapId(roadmapId);
    setRoadmapType(roadmapType);
  };

  const handleBackToCategories = () => {
    setSelectedRoadmapId(null);
    setRoadmapType(null);
  };

  return (
    <div className={`min-h-screen ${themeConfig.mainBg} ${themeConfig.bodyText} flex`}>
      {/* Sidebar */}
      <div className={`w-64 ${themeConfig.sidebarBg} border-r ${themeConfig.border} flex flex-col`}>
        {/* Logo Section */}
        <div className={`p-6 border-b ${themeConfig.border}`}>
          <div className="flex items-center gap-3">
            <div className="relative">
              <LogoIcon />
            </div>
            <div>
              <h1 className={`text-xl font-bold ${themeConfig.fontFamily} ${themeConfig.primaryText}`}>
                {themeConfig.logoText}
              </h1>
              <p className={`text-xs ${themeConfig.secondaryText} mb-2 ${themeConfig.fontFamily}`}>
                {themeConfig.logoSubtext}
              </p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4">
          <div className="space-y-2">
            <button
              onClick={() => setActiveTab('learning')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg ${themeConfig.fontFamily} text-sm transition-all ${
                activeTab === 'learning'
                  ? `${themeConfig.activeTab} border`
                  : `${themeConfig.secondaryText} ${themeConfig.hoverTab}`
              }`}
            >
              <Target className="w-5 h-5" />
              {themeConfig.learningLabel}
            </button>
            
            <button
              onClick={() => setActiveTab('news')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg ${themeConfig.fontFamily} text-sm transition-all ${
                activeTab === 'news'
                  ? `${themeConfig.activeTab} border`
                  : `${themeConfig.secondaryText} ${themeConfig.hoverTab}`
              }`}
            >
              <Newspaper className="w-5 h-5" />
              {themeConfig.newsLabel}
            </button>

            <button
              onClick={() => setActiveTab('metrics')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg ${themeConfig.fontFamily} text-sm transition-all ${
                activeTab === 'metrics'
                  ? `${themeConfig.activeTab} border`
                  : `${themeConfig.secondaryText} ${themeConfig.hoverTab}`
              }`}
            >
              <BarChart3 className="w-5 h-5" />
              {themeConfig.metricsLabel}
            </button>

            <button
              onClick={() => setActiveTab('roadmap')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg ${themeConfig.fontFamily} text-sm transition-all ${
                activeTab === 'roadmap'
                  ? `${themeConfig.activeTab} border`
                  : `${themeConfig.secondaryText} ${themeConfig.hoverTab}`
              }`}
            >
              <Monitor className="w-5 h-5" />
              {themeConfig.roadmapLabel}
            </button>

            <button
              onClick={() => setActiveTab('settings')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg ${themeConfig.fontFamily} text-sm transition-all ${
                activeTab === 'settings'
                  ? `${themeConfig.activeTab} border`
                  : `${themeConfig.secondaryText} ${themeConfig.hoverTab}`
              }`}
            >
              <Settings className="w-5 h-5" />
              {themeConfig.settingsLabel}
            </button>
          </div>
        </nav>

        {/* System Status */}
        <div className={`p-4 border-t ${themeConfig.border}`}>
          <div className={`text-xs ${themeConfig.secondaryText} mb-2 ${themeConfig.fontFamily}`}>
            {theme === 'cyberpunk' ? 'SYSTEM STATUS' : 'Status'}
          </div>
          <div className="flex items-center gap-2 text-xs">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-green-500 font-mono">
              {theme === 'cyberpunk' ? 'ONLINE' : 'Online'}
            </span>
          </div>
          {theme === 'cyberpunk' && (
            <div className="text-xs text-neutral-400 mt-1 font-mono">
              UPTIME: 72:15:30
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-screen">
        <div className={`flex-1 p-8 overflow-y-auto ${theme === 'gamified' ? 'gamified-scrollbar' : 'cyberpunk-scrollbar'}`}>
          {activeTab === 'learning' && (
            <div className="space-y-8">
              <div className={`border-b ${themeConfig.border} pb-6`}>
                <h2 className={`text-2xl font-bold ${themeConfig.primaryText} ${themeConfig.fontFamily} mb-2`}>
                  {themeConfig.mainHeader}
                </h2>
                <p className={`${themeConfig.secondaryText} ${themeConfig.fontFamily} text-sm`}>
                  {theme === 'cyberpunk' 
                    ? `LAST UPDATE: ${isClient ? currentTimestamp : '...'} UTC`
                    : 'Start learning something new today!'
                  }
                </p>
              </div>

              {/* Search and Generation */}
              <div className={`${themeConfig.cardBg} border ${themeConfig.border} rounded-lg p-6`}>
                <h3 className={`text-lg font-semibold mb-4 ${themeConfig.primaryText} ${themeConfig.fontFamily}`}>
                  {themeConfig.briefingHeader}
                </h3>
                
                <div className="space-y-4">
                  <div>
                    <label className={`block text-sm font-medium ${themeConfig.bodyText} mb-2 ${themeConfig.fontFamily}`}>
                      {themeConfig.objectiveLabel}
                    </label>
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={theme === 'cyberpunk' ? "Enter learning topic or query..." : "What would you like to learn about?"}
                      className={`w-full px-4 py-3 ${themeConfig.inputBg} border ${themeConfig.inputBorder} rounded-lg ${themeConfig.bodyText} placeholder-neutral-500 ${themeConfig.focusBorder} focus:outline-none ${themeConfig.fontFamily}`}
                      onKeyPress={(e) => e.key === 'Enter' && !isGenerating && handleGenerate()}
                    />
                    
                    {/* Sample Topics */}
                    <div className="mt-3">
                      <div className={`text-xs ${themeConfig.secondaryText} mb-2 ${themeConfig.fontFamily}`}>
                        {theme === 'cyberpunk' ? 'QUICK ACCESS PROTOCOLS:' : 'Popular topics:'}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {[
                          { category: 'Tech', topics: ['AI Agents', 'Model Context Protocol', 'Python', 'Machine Learning'] },
                          { category: 'Business', topics: ['Marketing Strategy', 'Project Management', 'Leadership'] },
                          { category: 'Science', topics: ['Quantum Physics', 'Biochemistry', 'Climate Science'] },
                          { category: 'Creative', topics: ['Digital Art', 'Music Theory', 'Creative Writing'] }
                        ].flatMap(domain => 
                          domain.topics.map(topic => (
                            <button
                              key={topic}
                              onClick={() => setSearchQuery(topic)}
                              className={`px-2 py-1 ${themeConfig.cardBg} hover:${themeConfig.activeTab.split(' ')[0]} hover:${themeConfig.activeTab.split(' ')[1]} hover:border-${theme === 'cyberpunk' ? 'orange' : 'green'}-500/30 border ${themeConfig.inputBorder} rounded text-xs transition-colors ${themeConfig.fontFamily} ${themeConfig.bodyText} hover:${themeConfig.primaryText}`}
                            >
                              {topic}
                            </button>
                          ))
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Learning Protocol */}
                    <div>
                      <label className={`block text-sm ${themeConfig.secondaryText} mb-2 ${themeConfig.fontFamily}`}>
                        {themeConfig.protocolLabel}
                      </label>
                      <select
                        value={selectedStyle.id}
                        onChange={(e) => {
                          const style = LEARNING_STYLES.find(s => s.id === e.target.value);
                          if (style) setSelectedStyle(style);
                        }}
                        className={`w-full px-3 py-2 border rounded text-${theme === 'cyberpunk' ? 'neutral-300' : 'gray-800'} text-sm focus:outline-none ${themeConfig.inputBg} ${themeConfig.inputBorder} ${themeConfig.focusBorder} ${themeConfig.fontFamily}`}
                      >
                        {LEARNING_STYLES.map((style) => (
                          <option key={style.id} value={style.id}>
                            {theme === 'cyberpunk' ? style.name.toUpperCase() : style.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Voice Selector */}
                    <div>
                      <label className={`block text-sm ${themeConfig.secondaryText} mb-2 ${themeConfig.fontFamily}`}>
                        {themeConfig.voiceLabel}
                      </label>
                      <VoiceSelector 
                        selectedVoice={selectedVoice}
                        onVoiceSelect={setSelectedVoice}
                        selectedLanguage={selectedLanguage.code.toLowerCase()}
                        disabled={isGenerating}
                        theme={{
                          primaryText: themeConfig.primaryText,
                          secondaryText: themeConfig.secondaryText,
                          fontFamily: themeConfig.fontFamily,
                          cardBg: themeConfig.cardBg,
                          inputBg: themeConfig.inputBg,
                          inputBorder: themeConfig.inputBorder,
                          focusBorder: themeConfig.focusBorder,
                          bodyText: themeConfig.bodyText,
                        }}
                      />
                    </div>

                    {/* Active Status as Checkbox */}
                    <div>
                      <label className={`block text-sm ${themeConfig.secondaryText} mb-2 ${themeConfig.fontFamily}`}>
                        {themeConfig.statusLabel}
                      </label>
                      <div className={`${themeConfig.inputBg} border ${themeConfig.inputBorder} rounded px-3 py-2 h-[40px] flex items-center`}>
                        <label className={`flex items-center gap-2 text-sm ${themeConfig.bodyText} ${themeConfig.fontFamily} cursor-pointer`}>
                          <input
                            type="checkbox"
                            checked={isStructuredMode}
                            onChange={(e) => setIsStructuredMode(e.target.checked)}
                            className={`rounded ${themeConfig.inputBorder} text-${theme === 'cyberpunk' ? 'orange' : 'green'}-500 focus:ring-${theme === 'cyberpunk' ? 'orange' : 'green'}-500`}
                          />
                          {theme === 'cyberpunk' ? 'STRUCTURED LEARNING MODE' : 'Structured Learning'}
                        </label>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={handleGenerate}
                    disabled={isGenerating}
                    className={`w-full py-3 ${themeConfig.primaryButton} disabled:bg-neutral-600 disabled:cursor-not-allowed text-${theme === 'cyberpunk' ? 'white' : 'gray-900'} font-semibold rounded-lg transition-all duration-300 ${themeConfig.fontFamily} relative overflow-hidden group`}
                  >
                    {/* Loading Animation Background */}
                    {isGenerating && (
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-pulse"></div>
                    )}
                    
                    {/* Button Content */}
                    <div className="relative flex items-center justify-center gap-2">
                      {isGenerating && (
                        <div className="flex space-x-1">
                          <div className={`w-2 h-2 ${theme === 'cyberpunk' ? 'bg-orange-400' : 'bg-green-400'} rounded-full animate-bounce`} style={{ animationDelay: '0ms' }}></div>
                          <div className={`w-2 h-2 ${theme === 'cyberpunk' ? 'bg-orange-400' : 'bg-green-400'} rounded-full animate-bounce`} style={{ animationDelay: '150ms' }}></div>
                          <div className={`w-2 h-2 ${theme === 'cyberpunk' ? 'bg-orange-400' : 'bg-green-400'} rounded-full animate-bounce`} style={{ animationDelay: '300ms' }}></div>
                        </div>
                      )}
                      
                      <span className={isGenerating ? 'animate-pulse' : ''}>
                        {isGenerating 
                          ? (theme === 'cyberpunk' ? 'DEPLOYING NEURAL PROTOCOLS...' : 'Generating content...')
                          : (isStructuredMode ? themeConfig.structuredButton : themeConfig.generateButton)
                        }
                      </span>
                      
                      {!isGenerating && (
                        <div className={`w-4 h-4 ${theme === 'cyberpunk' ? 'text-orange-400' : 'text-green-400'} transition-transform group-hover:translate-x-1`}>
                          <Zap className="w-full h-full" />
                        </div>
                      )}
                    </div>
                  </button>
                </div>
              </div>

              {/* Structured Learning Display */}
              {isStructuredMode && structuredLearning && (
                <StructuredLearningComponent
                  structuredLearning={structuredLearning}
                  onSectionPlay={handleSectionPlay}
                  currentPlayingSection={currentPlayingSection}
                  isPlaying={isPlaying}
                  onTogglePlay={handleTogglePlay}
                  onSkipTime={handleSkipTime}
                  currentTime={currentTime}
                  duration={duration}
                />
              )}

              {/* Original Content Display */}
              {!isStructuredMode && generatedContent && (
                <div className={`${themeConfig.cardBg} border ${themeConfig.border} rounded-lg p-6`}>
                  <h3 className={`text-lg font-semibold mb-4 ${themeConfig.primaryText} ${themeConfig.fontFamily}`}>
                    {themeConfig.outputHeader}
                  </h3>
                  <div className={`max-w-none ${themeConfig.cardBg}`}>
                    <p className={`${themeConfig.bodyText} leading-relaxed whitespace-pre-wrap`}>
                      {generatedContent}
                    </p>
                  </div>
                </div>
              )}

              {/* Original Audio Player */}
              {!isStructuredMode && audioUrl && (
                <AudioPlayer 
                  content={generatedContent}
                  audioUrl={audioUrl}
                  isGenerating={isGenerating}
                  topic={searchQuery}
                  style={selectedStyle}
                  language={selectedLanguage}
                  onContentGenerated={setGeneratedContent}
                  onAudioGenerated={setAudioUrl}
                  onGeneratingChange={setIsGenerating}
                />
              )}

              {/* Hidden audio element for structured learning */}
              <audio ref={audioRef} preload="metadata" />
            </div>
          )}

          {/* Dashboard Tab */}
          {activeTab === 'metrics' && <DashboardStats theme={themeConfig} />}

          {/* News Tab */}
          {activeTab === 'news' && (
            <div className={`h-full overflow-y-auto ${theme === 'gamified' ? 'gamified-scrollbar' : 'cyberpunk-scrollbar'}`}>
              <NewsSection 
                selectedVoice={selectedVoice}
                onVoiceSelect={setSelectedVoice}
                selectedLanguage={selectedLanguage.code.toLowerCase()}
                theme={themeConfig}
              />
            </div>
          )}

          {/* Roadmap Tab */}
          {activeTab === 'roadmap' && (
            <div className={`h-full overflow-y-auto ${theme === 'gamified' ? 'gamified-scrollbar' : 'cyberpunk-scrollbar'}`}>
              <div className="space-y-8">
                <div className={`border-b ${themeConfig.border} pb-6`}>
                  <h2 className={`text-2xl font-bold ${themeConfig.primaryText} ${themeConfig.fontFamily}`}>
                    {themeConfig.mainHeader}
                  </h2>
                  <p className={`text-sm ${themeConfig.secondaryText} ${themeConfig.fontFamily}`}>
                    {theme === 'cyberpunk' 
                      ? `LAST UPDATE: ${isClient ? currentTimestamp : '...'} UTC`
                      : 'Start learning something new today!'
                    }
                  </p>
                </div>

                {/* Roadmap Content */}
                {selectedRoadmapId && roadmapType ? (
                  <CareerRoadmap 
                    roadmapId={selectedRoadmapId}
                    roadmapType={roadmapType}
                    onBack={handleBackToCategories}
                    theme={themeConfig}
                  />
                ) : (
                  <RoadmapCategories 
                    onSelectRoadmap={handleRoadmapSelect}
                    theme={themeConfig}
                  />
                )}
              </div>
            </div>
          )}

          {/* Settings Tab */}
          {activeTab === 'settings' && (
            <div className={`h-full overflow-y-auto ${theme === 'gamified' ? 'gamified-scrollbar' : 'cyberpunk-scrollbar'}`}>
              <div className="space-y-8">
                <div className={`border-b ${themeConfig.border} pb-6`}>
                  <h2 className={`text-2xl font-bold ${themeConfig.primaryText} ${themeConfig.fontFamily}`}>
                    {themeConfig.settingsHeader}
                  </h2>
                  <p className={`text-sm ${themeConfig.secondaryText} ${themeConfig.fontFamily}`}>
                    {themeConfig.settingsSubtext}
                  </p>
                </div>

                {/* Theme Configuration */}
                <div className={`border rounded-lg p-6 ${themeConfig.cardBg} ${themeConfig.border}`}>
                  <h3 className={`text-lg font-semibold mb-4 ${themeConfig.primaryText} ${themeConfig.fontFamily}`}>
                    {themeConfig.themeLabel}
                  </h3>
                  <div className="space-y-4">
                    <div>
                      <label className={`block text-sm mb-3 ${themeConfig.secondaryText} ${themeConfig.fontFamily}`}>
                        {themeConfig.themeSubtext}
                      </label>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <button
                          onClick={() => setTheme('cyberpunk')}
                          className={`p-4 rounded-lg border-2 transition-all ${
                            theme === 'cyberpunk'
                              ? 'border-orange-500 bg-orange-500/20 text-orange-400'
                              : theme === 'gamified'
                              ? 'border-gray-300 bg-white text-gray-800 hover:border-orange-500/50'
                              : 'border-neutral-600 bg-neutral-800 text-neutral-300 hover:border-orange-500/50'
                          }`}
                        >
                          <div className="text-left">
                            <div className={`font-bold mb-1 ${theme === 'cyberpunk' ? 'font-mono' : ''}`}>
                              CYBERPUNK
                            </div>
                            <div className={`text-xs ${theme === 'gamified' ? 'text-gray-500' : 'text-neutral-400'}`}>
                              Tactical neural interface with orange accents
                            </div>
                          </div>
                        </button>
                        
                        <button
                          onClick={() => setTheme('gamified')}
                          className={`p-4 rounded-lg border-2 transition-all ${
                            theme === 'gamified'
                              ? 'border-green-500 bg-green-500/20 text-green-400'
                              : theme === 'cyberpunk'
                              ? 'border-neutral-600 bg-neutral-800 text-neutral-300 hover:border-green-500/50'
                              : 'border-gray-300 bg-white text-gray-800 hover:border-green-500/50'
                          }`}
                        >
                          <div className="text-left">
                            <div className="font-bold mb-1">
                              GAMIFIED
                            </div>
                            <div className={`text-xs ${theme === 'gamified' ? 'text-green-300' : theme === 'cyberpunk' ? 'text-neutral-400' : 'text-gray-500'}`}>
                              Spotify + Duolingo inspired learning experience
                            </div>
                          </div>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Language Configuration */}
                <div className={`border rounded-lg p-6 ${themeConfig.cardBg} ${themeConfig.border}`}>
                  <h3 className={`text-lg font-semibold mb-4 ${themeConfig.primaryText} ${themeConfig.fontFamily}`}>
                    {themeConfig.languageLabel}
                  </h3>
                  <div className="space-y-4">
                    <div>
                      <label className={`block text-sm mb-2 ${themeConfig.secondaryText} ${themeConfig.fontFamily}`}>
                        {themeConfig.languageSubtext}
                      </label>
                      <select
                        value={selectedLanguage.name}
                        onChange={(e) => {
                          const language = LANGUAGES.find(lang => lang.name === e.target.value);
                          if (language) setSelectedLanguage(language);
                        }}
                        className={`w-full px-3 py-2 border rounded text-${theme === 'cyberpunk' ? 'neutral-300' : 'gray-800'} text-sm focus:outline-none ${themeConfig.inputBg} ${themeConfig.inputBorder} ${themeConfig.focusBorder} ${themeConfig.fontFamily}`}
                      >
                        {LANGUAGES.map((language) => (
                          <option key={language.name} value={language.name}>
                            {theme === 'cyberpunk' 
                              ? `${language.name.toUpperCase()} - ${language.code.toUpperCase()}`
                              : `${language.name} (${language.code})`
                            }
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className={`text-xs ${themeConfig.secondaryText} ${themeConfig.fontFamily}`}>
                      {theme === 'cyberpunk' 
                        ? 'Selected language will be used for all content generation and voice synthesis operations.'
                        : 'This language will be used for all generated content and audio.'
                      }
                    </div>
                  </div>
                </div>

                {/* API Key Settings */}
                <ApiKeySettings theme={theme} />

                {/* Save Button */}
                <div className="pt-4 border-t border-neutral-600">
                  <button
                    onClick={handleSaveSettings}
                    disabled={isSavingSettings}
                    className={`w-full py-3 px-6 rounded-lg font-bold transition-all ${themeConfig.fontFamily} ${
                      isSavingSettings
                        ? 'bg-neutral-600 text-neutral-400 cursor-not-allowed'
                        : themeConfig.primaryText === 'text-green-600'
                        ? 'bg-green-600 hover:bg-green-700 text-white'
                        : 'bg-orange-600 hover:bg-orange-700 text-white'
                    }`}
                  >
                    {isSavingSettings ? (
                      <div className="flex items-center justify-center space-x-2">
                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                        <span>{themeConfig.primaryText === 'text-green-600' ? 'Saving Configuration...' : 'UPDATING PROTOCOLS...'}</span>
                      </div>
                    ) : (
                      themeConfig.primaryText === 'text-green-600' ? 'Save Configuration' : 'UPDATE SYSTEM PROTOCOLS'
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
