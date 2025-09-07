'use client';

import { useState, useEffect, useRef } from 'react';
import { Search, X, Clock, Lightbulb } from 'lucide-react';
import { getRecentTopics } from '@/lib/storage';

interface TopicInputProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

const POPULAR_TOPICS = [
  'Artificial Intelligence',
  'Climate Change',
  'Quantum Physics',
  'Digital Marketing',
  'Personal Finance',
  'Machine Learning',
  'Blockchain Technology',
  'Space Exploration',
  'Renewable Energy',
  'Cybersecurity',
  'Data Science',
  'Psychology',
  'Nutrition',
  'Photography',
  'Programming'
];

export default function TopicInput({ value, onChange, disabled = false }: TopicInputProps) {
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [recentTopics, setRecentTopics] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setRecentTopics(getRecentTopics(5));
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        suggestionsRef.current &&
        !suggestionsRef.current.contains(event.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(event.target as Node)
      ) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredSuggestions = POPULAR_TOPICS.filter(topic =>
    topic.toLowerCase().includes(value.toLowerCase()) && topic.toLowerCase() !== value.toLowerCase()
  );

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    onChange(newValue);
    setShowSuggestions(newValue.length > 0);
  };

  const handleSuggestionClick = (suggestion: string) => {
    onChange(suggestion);
    setShowSuggestions(false);
    inputRef.current?.blur();
  };

  const handleClear = () => {
    onChange('');
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      setShowSuggestions(false);
      inputRef.current?.blur();
    }
  };

  const isValid = value.length >= 3 && value.length <= 100;
  const showError = value.length > 0 && !isValid;

  return (
    <div className="relative">
      <div className="space-y-2">
        <label htmlFor="topic-input" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          What would you like to learn about?
        </label>
        
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          
          <input
            ref={inputRef}
            id="topic-input"
            type="text"
            value={value}
            onChange={handleInputChange}
            onFocus={() => setShowSuggestions(value.length > 0 || recentTopics.length > 0)}
            onKeyDown={handleKeyDown}
            disabled={disabled}
            placeholder="Enter any topic (e.g., Quantum Physics, Digital Marketing, Personal Finance)"
            className={`
              block w-full pl-10 pr-10 py-3 border rounded-lg text-sm placeholder-gray-500 
              focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200
              disabled:bg-gray-100 disabled:cursor-not-allowed dark:disabled:bg-gray-700
              ${showError 
                ? 'border-red-300 text-red-900 placeholder-red-300 focus:ring-red-500 focus:border-red-500 dark:border-red-600 dark:text-red-400' 
                : 'border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white'
              }
            `}
          />
          
          {value && (
            <button
              onClick={handleClear}
              disabled={disabled}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 disabled:cursor-not-allowed"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Character count and validation */}
        <div className="flex items-center justify-between text-xs">
          <div className={`${showError ? 'text-red-600 dark:text-red-400' : 'text-gray-500 dark:text-gray-400'}`}>
            {value.length < 3 && value.length > 0 && 'Minimum 3 characters required'}
            {value.length > 100 && 'Maximum 100 characters allowed'}
            {isValid && '✓ Topic looks good!'}
          </div>
          <div className={`${value.length > 90 ? 'text-red-600 dark:text-red-400' : 'text-gray-500 dark:text-gray-400'}`}>
            {value.length}/100
          </div>
        </div>
      </div>

      {/* Suggestions dropdown */}
      {showSuggestions && !disabled && (
        <div 
          ref={suggestionsRef}
          className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg shadow-lg max-h-80 overflow-y-auto"
        >
          {/* Recent topics */}
          {recentTopics.length > 0 && value.length === 0 && (
            <div className="p-3 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center space-x-2 text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">
                <Clock className="w-3 h-3" />
                <span>Recent Topics</span>
              </div>
              <div className="space-y-1">
                {recentTopics.map((topic, index) => (
                  <button
                    key={index}
                    onClick={() => handleSuggestionClick(topic)}
                    className="w-full text-left px-2 py-1 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors duration-150"
                  >
                    {topic}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Filtered suggestions */}
          {filteredSuggestions.length > 0 && (
            <div className="p-3">
              <div className="flex items-center space-x-2 text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">
                <Lightbulb className="w-3 h-3" />
                <span>Popular Topics</span>
              </div>
              <div className="space-y-1">
                {filteredSuggestions.slice(0, 8).map((suggestion, index) => (
                  <button
                    key={index}
                    onClick={() => handleSuggestionClick(suggestion)}
                    className="w-full text-left px-2 py-1 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors duration-150"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* No suggestions */}
          {filteredSuggestions.length === 0 && recentTopics.length === 0 && value.length > 0 && (
            <div className="p-4 text-center text-sm text-gray-500 dark:text-gray-400">
              No suggestions found. Try a different topic!
            </div>
          )}

          {/* Popular topics when no input */}
          {value.length === 0 && recentTopics.length === 0 && (
            <div className="p-3">
              <div className="flex items-center space-x-2 text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">
                <Lightbulb className="w-3 h-3" />
                <span>Popular Topics</span>
              </div>
              <div className="grid grid-cols-1 gap-1">
                {POPULAR_TOPICS.slice(0, 6).map((topic, index) => (
                  <button
                    key={index}
                    onClick={() => handleSuggestionClick(topic)}
                    className="text-left px-2 py-1 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors duration-150"
                  >
                    {topic}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
