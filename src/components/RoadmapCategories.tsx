'use client';

import { Users } from 'lucide-react';

interface RoadmapCategoriesProps {
  onSelectRoadmap: (roadmapId: string, type: 'role' | 'skill') => void;
  theme: any;
}

export default function RoadmapCategories({ onSelectRoadmap, theme }: RoadmapCategoriesProps) {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className={`${theme.cardBg} border ${theme.border} rounded-lg p-6`}>
        <h3 className={`text-lg font-semibold mb-6 ${theme.primaryText} ${theme.fontFamily}`}>
          {theme.fontFamily === 'font-mono' ? 'CAREER PROTOCOL CENTER' : 'Career Roadmap Center'}
        </h3>
        
        {/* Product Management Button */}
        <div className="flex justify-center">
          <button
            onClick={() => onSelectRoadmap('product-management', 'role')}
            className={`${theme.cardBg} border-2 ${theme.fontFamily === 'font-mono' ? 'border-orange-500 hover:border-orange-400' : 'border-green-500 hover:border-green-400'} rounded-lg p-8 transition-all hover:shadow-lg group`}
          >
            <div className="text-center">
              <div className={`w-16 h-16 mx-auto mb-4 rounded-full ${theme.fontFamily === 'font-mono' ? 'bg-orange-500/20' : 'bg-green-500/20'} flex items-center justify-center`}>
                <Users className={`w-8 h-8 ${theme.fontFamily === 'font-mono' ? 'text-orange-500' : 'text-green-500'}`} />
              </div>
              <h4 className={`text-xl font-bold ${theme.primaryText} ${theme.fontFamily} mb-2`}>
                {theme.fontFamily === 'font-mono' ? 'PRODUCT MANAGER PROTOCOL' : 'Product Management'}
              </h4>
              <p className={`${theme.secondaryText} ${theme.fontFamily} text-sm`}>
                {theme.fontFamily === 'font-mono' 
                  ? 'Complete tactical guide for product management mastery'
                  : 'Comprehensive roadmap for product management career development'
                }
              </p>
              <div className={`mt-4 text-sm ${theme.fontFamily === 'font-mono' ? 'text-orange-400' : 'text-green-600'} ${theme.fontFamily}`}>
                6 Phases • 52 Weeks • Complete Guide
              </div>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}
