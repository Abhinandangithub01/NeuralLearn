'use client';

import { LearningStyle } from '@/types';

interface StyleSelectorProps {
  styles: LearningStyle[];
  selectedStyle: LearningStyle;
  onStyleChange: (style: LearningStyle) => void;
  disabled?: boolean;
}

export default function StyleSelector({ 
  styles, 
  selectedStyle, 
  onStyleChange, 
  disabled = false 
}: StyleSelectorProps) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {styles.map((style) => (
          <button
            key={style.id}
            onClick={() => onStyleChange(style)}
            disabled={disabled}
            className={`
              style-card p-4 rounded-lg border-2 text-left transition-all duration-200
              disabled:opacity-50 disabled:cursor-not-allowed
              ${selectedStyle.id === style.id
                ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 dark:border-blue-400'
                : 'border-gray-200 hover:border-gray-300 dark:border-gray-600 dark:hover:border-gray-500 bg-white dark:bg-gray-700'
              }
            `}
          >
            <div className="flex items-start space-x-3">
              <div className="text-2xl flex-shrink-0 mt-1">
                {style.icon}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <h4 className="font-medium text-gray-900 dark:text-white text-sm">
                    {style.name}
                  </h4>
                  <span className="text-xs text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-600 px-2 py-1 rounded-full">
                    {style.estimatedDuration}min
                  </span>
                </div>
                <p className="text-xs text-gray-600 dark:text-gray-300 line-clamp-2">
                  {style.description}
                </p>
              </div>
            </div>
            
            {selectedStyle.id === style.id && (
              <div className="mt-3 flex items-center text-blue-600 dark:text-blue-400">
                <div className="w-2 h-2 bg-blue-600 dark:bg-blue-400 rounded-full mr-2"></div>
                <span className="text-xs font-medium">Selected</span>
              </div>
            )}
          </button>
        ))}
      </div>

      {/* Selected style details */}
      <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
        <div className="flex items-center space-x-2 mb-2">
          <span className="text-lg">{selectedStyle.icon}</span>
          <h4 className="font-medium text-gray-900 dark:text-white">
            {selectedStyle.name}
          </h4>
        </div>
        <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">
          {selectedStyle.description}
        </p>
        <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
          <span>Estimated duration: {selectedStyle.estimatedDuration} minutes</span>
          <span>Voice optimized</span>
        </div>
      </div>
    </div>
  );
}
