'use client';

import { Language } from '@/types';

interface LanguageSelectorProps {
  languages: Language[];
  selectedLanguage: Language;
  onLanguageChange: (language: Language) => void;
  disabled?: boolean;
}

export default function LanguageSelector({ 
  languages, 
  selectedLanguage, 
  onLanguageChange, 
  disabled = false 
}: LanguageSelectorProps) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-2">
        {languages.map((language) => (
          <button
            key={language.code}
            onClick={() => onLanguageChange(language)}
            disabled={disabled}
            className={`
              flex items-center space-x-3 p-3 rounded-lg border-2 text-left transition-all duration-200
              disabled:opacity-50 disabled:cursor-not-allowed
              ${selectedLanguage.code === language.code
                ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 dark:border-blue-400'
                : 'border-gray-200 hover:border-gray-300 dark:border-gray-600 dark:hover:border-gray-500 bg-white dark:bg-gray-700'
              }
            `}
          >
            <span className="text-2xl flex-shrink-0">
              {language.flag}
            </span>
            <div className="flex-1">
              <h4 className="font-medium text-gray-900 dark:text-white">
                {language.name}
              </h4>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {language.supportedVoices.length} voice{language.supportedVoices.length !== 1 ? 's' : ''} available
              </p>
            </div>
            {selectedLanguage.code === language.code && (
              <div className="flex items-center text-blue-600 dark:text-blue-400">
                <div className="w-2 h-2 bg-blue-600 dark:bg-blue-400 rounded-full mr-2"></div>
                <span className="text-xs font-medium">Selected</span>
              </div>
            )}
          </button>
        ))}
      </div>

      {/* Selected language info */}
      <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
        <div className="flex items-center space-x-2 mb-2">
          <span className="text-lg">{selectedLanguage.flag}</span>
          <h4 className="font-medium text-gray-900 dark:text-white">
            {selectedLanguage.name}
          </h4>
        </div>
        <p className="text-sm text-gray-600 dark:text-gray-300">
          Content will be generated and narrated in {selectedLanguage.name}
        </p>
        <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">
          Available voices: {selectedLanguage.supportedVoices.join(', ')}
        </div>
      </div>
    </div>
  );
}
