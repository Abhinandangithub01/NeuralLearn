'use client';

import { useState, useEffect } from 'react';
import { Clock, ExternalLink, Loader2, Newspaper, Play, Volume2, Cpu, TrendingUp, Beaker, Heart, Film } from 'lucide-react';
import { NewsArticle, getNewsByCategory, getTopHeadlines } from '@/lib/news';
import { LearningStyle, VoiceOption } from '@/types';
import { LEARNING_STYLES } from '@/utils/constants';
import VoiceSelector from './VoiceSelector';
import { generateSectionContent } from '@/lib/gemini';
import { textToSpeech } from '@/lib/elevenlabs';
import { toast } from 'react-hot-toast';

interface NewsSectionProps {
  selectedVoice: VoiceOption | null;
  onVoiceSelect: (voice: VoiceOption) => void;
  selectedLanguage: string;
  theme: any; // Theme configuration object
}

export default function NewsSection({ selectedVoice, onVoiceSelect, selectedLanguage, theme }: NewsSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState('technology');
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedStyle, setSelectedStyle] = useState<LearningStyle>(LEARNING_STYLES[0]);
  const [generatingAudio, setGeneratingAudio] = useState<string | null>(null);
  const [playingAudio, setPlayingAudio] = useState<string | null>(null);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const newsCategories = [
    { id: 'technology', name: theme.fontFamily === 'font-mono' ? 'TECH' : 'Tech', icon: Cpu },
    { id: 'business', name: theme.fontFamily === 'font-mono' ? 'FINANCE' : 'Finance', icon: TrendingUp },
    { id: 'science', name: theme.fontFamily === 'font-mono' ? 'SCIENCE' : 'Science', icon: Beaker },
    { id: 'health', name: theme.fontFamily === 'font-mono' ? 'HEALTH' : 'Health', icon: Heart },
    { id: 'entertainment', name: theme.fontFamily === 'font-mono' ? 'ENTERTAINMENT' : 'Entertainment', icon: Film }
  ];

  useEffect(() => {
    loadNews();
  }, [selectedCategory]);

  const loadNews = async () => {
    setIsLoading(true);
    try {
      const response = await getNewsByCategory(selectedCategory, 'us');
      setArticles(response.articles);
    } catch (error) {
      console.error('Error loading news:', error);
      toast.error('Failed to load news');
    } finally {
      setIsLoading(false);
    }
  };

  const formatTimeAgo = (publishedAt: string) => {
    if (!isClient) return '...';

    const now = new Date();
    const published = new Date(publishedAt);
    const diffInHours = Math.floor((now.getTime() - published.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return theme.fontFamily === 'font-mono' ? 'JUST NOW' : 'Just now';
    if (diffInHours < 24) return theme.fontFamily === 'font-mono' ? `${diffInHours}H AGO` : `${diffInHours}h ago`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays === 1) return theme.fontFamily === 'font-mono' ? '1 DAY AGO' : '1 day ago';
    return theme.fontFamily === 'font-mono' ? `${diffInDays} DAYS AGO` : `${diffInDays} days ago`;
  };

  const generateNewsAudio = async (article: NewsArticle) => {
    if (!selectedVoice) {
      toast.error(theme.fontFamily === 'font-mono' ? 'SELECT VOICE PROTOCOL FIRST' : 'Please select a voice first');
      return;
    }

    setGeneratingAudio(article.id);
    
    try {
      toast.loading(`${theme.fontFamily === 'font-mono' ? 'GENERATING AUDIO FOR:' : 'Generating audio for:'} ${article.title.substring(0, 30)}...`, { id: 'news-audio' });
      
      const educationalContent = await generateSectionContent(
        `News Analysis: ${article.title}`,
        article.title,
        article.description,
        'English'
      );
      
      const audioUrl = await textToSpeech(educationalContent, selectedVoice.voice_id);
      
      const audio = new Audio(audioUrl);
      setPlayingAudio(article.id);
      
      audio.addEventListener('ended', () => {
        setPlayingAudio(null);
      });
      
      await audio.play();
      toast.success(theme.fontFamily === 'font-mono' ? 'AUDIO TRANSMISSION ACTIVE' : 'Audio ready to play', { id: 'news-audio' });
      
    } catch (error) {
      console.error('Error generating news audio:', error);
      toast.error(theme.fontFamily === 'font-mono' ? 'AUDIO GENERATION FAILED' : 'Audio generation failed', { id: 'news-audio' });
    } finally {
      setGeneratingAudio(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* News Controls */}
      <div className={`${theme.cardBg} border ${theme.border} rounded-lg p-6`}>
        <h3 className={`text-lg font-semibold mb-4 ${theme.primaryText} ${theme.fontFamily}`}>
          {theme.fontFamily === 'font-mono' ? 'NEWS INTELLIGENCE CENTER' : 'News Center'}
        </h3>
        
        {/* Category Selection */}
        <div className="space-y-4 mb-6">
          <h3 className={`text-sm ${theme.fontFamily} ${theme.primaryText} uppercase tracking-wider`}>
            {theme.fontFamily === 'font-mono' ? 'NEWS CATEGORIES' : 'Categories'}
          </h3>
          <div className="flex flex-wrap gap-3">
            {newsCategories.map((category) => {
              const IconComponent = category.icon;
              return (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`flex items-center gap-2 px-4 py-3 rounded-lg ${theme.fontFamily} text-sm transition-all ${
                    selectedCategory === category.id
                      ? `${theme.activeTab} border`
                      : `${theme.secondaryText} ${theme.hoverTab}`
                  }`}
                >
                  <IconComponent className="w-4 h-4" />
                  {category.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Learning and Voice Protocols */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={`block text-sm ${theme.secondaryText} mb-2 ${theme.fontFamily}`}>
              {theme.fontFamily === 'font-mono' ? 'LEARNING PROTOCOL:' : 'Learning Style:'}
            </label>
            <select
              value={selectedStyle.id}
              onChange={(e) => {
                const style = LEARNING_STYLES.find(s => s.id === e.target.value);
                if (style) setSelectedStyle(style);
              }}
              className={`w-full px-3 py-2 ${theme.inputBg} border ${theme.inputBorder} rounded ${theme.whiteText} text-sm ${theme.focusBorder} focus:outline-none ${theme.fontFamily}`}
            >
              {LEARNING_STYLES.map((style) => (
                <option key={style.id} value={style.id}>
                  {theme.fontFamily === 'font-mono' ? style.name.toUpperCase() : style.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={`block text-sm ${theme.secondaryText} mb-2 ${theme.fontFamily}`}>
              {theme.fontFamily === 'font-mono' ? 'VOICE PROTOCOL:' : 'Voice:'}
            </label>
            <VoiceSelector 
              selectedVoice={selectedVoice}
              onVoiceSelect={onVoiceSelect}
              selectedLanguage={selectedLanguage}
              theme={{
                primaryText: theme.primaryText,
                secondaryText: theme.secondaryText,
                fontFamily: theme.fontFamily,
                cardBg: theme.cardBg,
                inputBg: theme.inputBg,
                inputBorder: theme.inputBorder,
                focusBorder: theme.focusBorder,
                bodyText: theme.bodyText
              }}
            />
          </div>
        </div>
      </div>

      {/* News Feed */}
      <div className={`${theme.cardBg} border ${theme.border} rounded-lg p-6`}>
        <div className="flex items-center justify-between mb-4">
          <h3 className={`text-lg font-semibold ${theme.primaryText} ${theme.fontFamily}`}>
            {theme.fontFamily === 'font-mono' 
              ? `LIVE NEWS FEED - ${newsCategories.find(c => c.id === selectedCategory)?.name}`
              : `${newsCategories.find(c => c.id === selectedCategory)?.name} News`
            }
          </h3>
          <button
            onClick={loadNews}
            disabled={isLoading}
            className={`px-3 py-1 ${theme.primaryButton} disabled:bg-neutral-600 text-white text-xs rounded ${theme.fontFamily} transition-colors`}
          >
            {isLoading 
              ? (theme.fontFamily === 'font-mono' ? 'UPDATING...' : 'Loading...') 
              : (theme.fontFamily === 'font-mono' ? 'REFRESH' : 'Refresh')
            }
          </button>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className={`h-8 w-8 animate-spin ${theme.primaryText}`} />
            <span className={`ml-2 ${theme.secondaryText} ${theme.fontFamily}`}>
              {theme.fontFamily === 'font-mono' ? 'LOADING NEWS FEED...' : 'Loading news...'}
            </span>
          </div>
        ) : (
          <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 ${theme.primaryText}`}>
            {articles.map((article) => (
              <div
                key={article.id}
                className={`${theme.fontFamily === 'font-mono' ? 'bg-neutral-900 border-neutral-600 hover:border-orange-500/50' : `${theme.cardBg} ${theme.inputBorder} hover:border-green-400`} border rounded-lg p-4 transition-colors ${theme.fontFamily === 'font-mono' ? '' : 'shadow-sm hover:shadow-md'}`}
              >
                {/* Article Image */}
                {article.urlToImage && (
                  <div className="mb-3">
                    <img
                      src={article.urlToImage}
                      alt={article.title}
                      className="w-full h-32 object-cover rounded"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  </div>
                )}

                {/* Article Content */}
                <div className="space-y-2">
                  <h4 className={`text-sm font-semibold ${theme.whiteText} ${theme.fontFamily} leading-tight line-clamp-2`}>
                    {article.title}
                  </h4>
                  
                  <p className={`text-xs ${theme.secondaryText} leading-relaxed line-clamp-3`}>
                    {article.description}
                  </p>

                  {/* Article Meta */}
                  <div className={`flex items-center justify-between text-xs ${theme.secondaryText} ${theme.fontFamily}`}>
                    <span>{article.source.name}</span>
                    <div className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      <span>{formatTimeAgo(article.publishedAt)}</span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center gap-2 pt-2">
                    <button
                      onClick={() => generateNewsAudio(article)}
                      disabled={generatingAudio === article.id || !selectedVoice}
                      className={`flex-1 px-2 py-1 ${theme.primaryButton} disabled:bg-neutral-600 text-white text-xs rounded ${theme.fontFamily} transition-all duration-300 flex items-center justify-center gap-1 relative overflow-hidden group`}
                    >
                      {/* Loading Animation Background */}
                      {generatingAudio === article.id && (
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-pulse"></div>
                      )}
                      
                      {/* Button Content */}
                      <div className="relative flex items-center gap-1">
                        {generatingAudio === article.id ? (
                          <>
                            <div className="flex space-x-0.5">
                              <div className={`w-1 h-1 ${theme.fontFamily === 'font-mono' ? 'bg-orange-400' : 'bg-green-400'} rounded-full animate-bounce`} style={{ animationDelay: '0ms' }}></div>
                              <div className={`w-1 h-1 ${theme.fontFamily === 'font-mono' ? 'bg-orange-400' : 'bg-green-400'} rounded-full animate-bounce`} style={{ animationDelay: '150ms' }}></div>
                              <div className={`w-1 h-1 ${theme.fontFamily === 'font-mono' ? 'bg-orange-400' : 'bg-green-400'} rounded-full animate-bounce`} style={{ animationDelay: '300ms' }}></div>
                            </div>
                            <span className="animate-pulse">
                              {theme.fontFamily === 'font-mono' ? 'NEURAL SYNTHESIS...' : 'Generating...'}
                            </span>
                          </>
                        ) : playingAudio === article.id ? (
                          <>
                            <Volume2 className="h-3 w-3 animate-pulse" />
                            {theme.fontFamily === 'font-mono' ? 'PLAYING' : 'Playing'}
                          </>
                        ) : (
                          <>
                            <Play className={`h-3 w-3 transition-transform group-hover:scale-110`} />
                            {theme.fontFamily === 'font-mono' ? 'LEARN' : 'Learn'}
                          </>
                        )}
                      </div>
                    </button>
                    
                    <a
                      href={article.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`px-2 py-1 ${theme.fontFamily === 'font-mono' ? 'bg-neutral-700 hover:bg-neutral-600 text-neutral-300' : `${theme.inputBg} ${theme.inputBorder} ${theme.bodyText} hover:bg-gray-50`} text-xs rounded ${theme.fontFamily} transition-colors flex items-center gap-1`}
                    >
                      <ExternalLink className="h-3 w-3" />
                      {theme.fontFamily === 'font-mono' ? 'READ' : 'Read'}
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {!isLoading && articles.length === 0 && (
          <div className="text-center py-12">
            <Newspaper className={`h-12 w-12 ${theme.secondaryText} mx-auto mb-2`} />
            <p className={`${theme.secondaryText} ${theme.fontFamily}`}>
              {theme.fontFamily === 'font-mono' ? 'NO RECENT NEWS AVAILABLE' : 'No recent news available'}
            </p>
            <p className={`text-xs ${theme.secondaryText} ${theme.fontFamily} mt-1`}>
              {theme.fontFamily === 'font-mono' ? 'Try refreshing or select a different category' : 'Try refreshing or select a different category'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
