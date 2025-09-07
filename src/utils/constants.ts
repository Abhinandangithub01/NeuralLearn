import { LearningStyle, Language, TemplateCollection } from '@/types';

export const LEARNING_STYLES: LearningStyle[] = [
  {
    id: 'eli5',
    name: 'Explain Like I\'m 5',
    description: 'Simple explanations with analogies and storytelling',
    icon: '🧒',
    promptTemplate: `Transform this content into 'Explain Like I'm 5' format: {content}

Create clean educational narration suitable for text-to-speech:
- Use simple words a child would understand
- Include fun analogies and comparisons
- Add storytelling elements to make it engaging
- Remove jargon and complex terms
- Keep the core educational value
- Write as continuous narrative without breaks or stage directions
- Language: {language}`,
    voiceSettings: {
      voice: 'friendly_female',
      speed: 0.9,
      pitch: 1.1,
      stability: 0.8
    },
    estimatedDuration: 5
  },
  {
    id: 'podcast',
    name: 'Conversational',
    description: 'Friendly, conversational educational narration',
    icon: '🗣️',
    promptTemplate: `Convert this content into conversational educational narration: {content}

Create clean spoken content for text-to-speech:
- Use a friendly, conversational tone as if speaking directly to the learner
- Include natural speech patterns and smooth transitions
- Ask rhetorical questions to engage the listener
- Use "you" to address the learner directly
- Maintain educational focus without podcast formatting
- Write as continuous educational narrative
- NO music cues, introductions, or segment breaks
- Language: {language}`,
    voiceSettings: {
      voice: 'professional_male',
      speed: 1.0,
      pitch: 1.0,
      stability: 0.9
    },
    estimatedDuration: 8
  },
  {
    id: 'academic',
    name: 'Academic Lecture',
    description: 'Structured, detailed, and professional presentation',
    icon: '🎓',
    promptTemplate: `Present this content as an academic lecture: {content}

Create formal educational narration for text-to-speech:
- Use formal, scholarly tone appropriate for academic setting
- Structure with clear introduction, main points, and conclusion
- Include definitions and detailed examples
- Reference relevant concepts and theories
- Maintain professional delivery throughout
- Add smooth transitional phrases between ideas
- Write as continuous academic narration
- Language: {language}`,
    voiceSettings: {
      voice: 'academic_male',
      speed: 0.95,
      pitch: 0.9,
      stability: 0.95
    },
    estimatedDuration: 10
  },
  {
    id: 'storytelling',
    name: 'Storytelling Mode',
    description: 'Narrative approach with characters and scenarios',
    icon: '📚',
    promptTemplate: `Transform this content into educational storytelling: {content}

Create narrative educational content for text-to-speech:
- Develop characters that represent key concepts
- Build an engaging narrative arc around the educational content
- Use dialogue and realistic scenarios to illustrate points
- Make abstract concepts concrete through story elements
- Include natural conflict and resolution
- Maintain educational value while entertaining
- Write as continuous story narration
- Language: {language}`,
    voiceSettings: {
      voice: 'narrator_female',
      speed: 1.0,
      pitch: 1.05,
      stability: 0.85
    },
    estimatedDuration: 7
  },
  {
    id: 'debate',
    name: 'Multiple Perspectives',
    description: 'Exploring different viewpoints and considerations',
    icon: '⚖️',
    promptTemplate: `Present this content exploring multiple perspectives: {content}

Create balanced educational narration for text-to-speech:
- Introduce the topic and various viewpoints that exist
- Present arguments from different perspectives fairly
- Include counterarguments and alternative approaches
- Discuss advantages and disadvantages of different views
- Conclude with balanced summary of key considerations
- Encourage critical thinking about the topic
- Write as continuous educational exploration
- Language: {language}`,
    voiceSettings: {
      voice: 'debate_moderator',
      speed: 1.05,
      pitch: 1.0,
      stability: 0.9
    },
    estimatedDuration: 9
  },
  {
    id: 'interview',
    name: 'Expert Insights',
    description: 'In-depth exploration with expert knowledge',
    icon: '🗣️',
    promptTemplate: `Present this content as expert insights and analysis: {content}

Create expert educational narration for text-to-speech:
- Share deep knowledge and professional insights about the topic
- Provide detailed explanations from an expert perspective
- Include practical applications and real-world examples
- Offer professional advice and best practices
- Share relevant experiences and case studies
- Provide actionable recommendations
- Write as continuous expert narration
- Language: {language}`,
    voiceSettings: {
      voice: 'interviewer_neutral',
      speed: 1.0,
      pitch: 1.0,
      stability: 0.9
    },
    estimatedDuration: 8
  },
  {
    id: 'news',
    name: 'News Analysis',
    description: 'Clear, factual presentation with current relevance',
    icon: '📺',
    promptTemplate: `Present this content as educational news analysis: {content}

Create clear informational narration for text-to-speech:
- Start with key facts and main points
- Provide supporting details and important context
- Include relevant background information
- Discuss current implications and significance
- Explain impact on different groups or areas
- Conclude with summary of important takeaways
- Write as continuous informational narration
- Language: {language}`,
    voiceSettings: {
      voice: 'news_anchor',
      speed: 1.1,
      pitch: 1.0,
      stability: 0.95
    },
    estimatedDuration: 6
  },
  {
    id: 'comedy',
    name: 'Comedy Approach',
    description: 'Humorous educational content with jokes and wit',
    icon: '😄',
    promptTemplate: `Transform this content into humorous educational narration: {content}

Create entertaining educational content for text-to-speech:
- Use humor to make concepts memorable and engaging
- Include appropriate jokes, puns, and witty observations
- Create funny scenarios and amusing analogies
- Maintain educational accuracy while being entertaining
- Use comedic timing in the written narrative
- Keep content light-hearted but genuinely informative
- Write as continuous humorous educational narration
- Language: {language}`,
    voiceSettings: {
      voice: 'comedian_energetic',
      speed: 1.1,
      pitch: 1.1,
      stability: 0.8
    },
    estimatedDuration: 6
  }
];

export const LANGUAGES: Language[] = [
  {
    code: 'en',
    name: 'English',
    flag: '🇺🇸',
    supportedVoices: ['friendly_female', 'professional_male', 'academic_male', 'narrator_female']
  },
  {
    code: 'es',
    name: 'Spanish',
    flag: '🇪🇸',
    supportedVoices: ['spanish_female', 'spanish_male']
  },
  {
    code: 'fr',
    name: 'French',
    flag: '🇫🇷',
    supportedVoices: ['french_female', 'french_male']
  },
  {
    code: 'de',
    name: 'German',
    flag: '🇩🇪',
    supportedVoices: ['german_female', 'german_male']
  },
  {
    code: 'hi',
    name: 'Hindi',
    flag: '🇮🇳',
    supportedVoices: ['hindi_female', 'hindi_male']
  },
  {
    code: 'ta',
    name: 'Tamil',
    flag: '🇮🇳',
    supportedVoices: ['tamil_female', 'tamil_male']
  }
];

export const TEMPLATE_COLLECTIONS: TemplateCollection[] = [
  {
    id: 'science',
    name: 'Explain Science',
    description: 'Physics, Chemistry, and Biology fundamentals',
    icon: '🔬',
    topics: [
      { id: 'gravity', name: 'Gravity', category: 'Physics', difficulty: 'beginner', estimatedDuration: 5 },
      { id: 'energy', name: 'Energy', category: 'Physics', difficulty: 'intermediate', estimatedDuration: 7 },
      { id: 'quantum', name: 'Quantum Basics', category: 'Physics', difficulty: 'advanced', estimatedDuration: 10 },
      { id: 'atoms', name: 'Atomic Structure', category: 'Chemistry', difficulty: 'beginner', estimatedDuration: 6 },
      { id: 'bonds', name: 'Chemical Bonds', category: 'Chemistry', difficulty: 'intermediate', estimatedDuration: 8 },
      { id: 'dna', name: 'DNA', category: 'Biology', difficulty: 'intermediate', estimatedDuration: 7 },
      { id: 'evolution', name: 'Evolution', category: 'Biology', difficulty: 'intermediate', estimatedDuration: 9 },
      { id: 'photosynthesis', name: 'Photosynthesis', category: 'Biology', difficulty: 'beginner', estimatedDuration: 6 }
    ],
    recommendedStyles: ['eli5', 'storytelling', 'academic'],
    targetAudience: 'General learners interested in science'
  },
  {
    id: 'business',
    name: 'Business Basics',
    description: 'Entrepreneurship, Marketing, and Finance essentials',
    icon: '💼',
    topics: [
      { id: 'startup', name: 'Starting a Business', category: 'Entrepreneurship', difficulty: 'beginner', estimatedDuration: 8 },
      { id: 'market-research', name: 'Market Research', category: 'Entrepreneurship', difficulty: 'intermediate', estimatedDuration: 7 },
      { id: 'digital-marketing', name: 'Digital Marketing', category: 'Marketing', difficulty: 'beginner', estimatedDuration: 6 },
      { id: 'branding', name: 'Brand Building', category: 'Marketing', difficulty: 'intermediate', estimatedDuration: 8 },
      { id: 'investing', name: 'Investing Basics', category: 'Finance', difficulty: 'beginner', estimatedDuration: 7 },
      { id: 'budgeting', name: 'Personal Budgeting', category: 'Finance', difficulty: 'beginner', estimatedDuration: 5 },
      { id: 'crypto', name: 'Cryptocurrency', category: 'Finance', difficulty: 'intermediate', estimatedDuration: 9 }
    ],
    recommendedStyles: ['academic', 'interview', 'podcast'],
    targetAudience: 'Aspiring entrepreneurs and business professionals'
  },
  {
    id: 'tech',
    name: 'Tech Made Simple',
    description: 'AI, Blockchain, Web Development, and Cybersecurity',
    icon: '💻',
    topics: [
      { id: 'ai-basics', name: 'AI/Machine Learning Basics', category: 'Technology', difficulty: 'beginner', estimatedDuration: 8 },
      { id: 'blockchain', name: 'Blockchain and Web3', category: 'Technology', difficulty: 'intermediate', estimatedDuration: 10 },
      { id: 'web-dev', name: 'Web Development Fundamentals', category: 'Technology', difficulty: 'beginner', estimatedDuration: 9 },
      { id: 'cybersecurity', name: 'Cybersecurity Awareness', category: 'Technology', difficulty: 'beginner', estimatedDuration: 7 }
    ],
    recommendedStyles: ['eli5', 'podcast', 'debate'],
    targetAudience: 'Tech enthusiasts and beginners'
  },
  {
    id: 'life-skills',
    name: 'Life Skills',
    description: 'Personal Finance, Health, and Practical Skills',
    icon: '🏠',
    topics: [
      { id: 'personal-finance', name: 'Personal Finance', category: 'Finance', difficulty: 'beginner', estimatedDuration: 8 },
      { id: 'taxes', name: 'Understanding Taxes', category: 'Finance', difficulty: 'intermediate', estimatedDuration: 7 },
      { id: 'nutrition', name: 'Nutrition Basics', category: 'Health', difficulty: 'beginner', estimatedDuration: 6 },
      { id: 'exercise', name: 'Exercise and Fitness', category: 'Health', difficulty: 'beginner', estimatedDuration: 7 },
      { id: 'cooking', name: 'Cooking Fundamentals', category: 'Practical', difficulty: 'beginner', estimatedDuration: 8 }
    ],
    recommendedStyles: ['podcast', 'interview', 'eli5'],
    targetAudience: 'Adults looking to improve daily life skills'
  },
  {
    id: 'current-affairs',
    name: 'Current Affairs',
    description: 'Climate, Space, Technology, and Global Economics',
    icon: '🌍',
    topics: [
      { id: 'climate-change', name: 'Climate Change', category: 'Environment', difficulty: 'intermediate', estimatedDuration: 10 },
      { id: 'space-exploration', name: 'Space Exploration', category: 'Science', difficulty: 'intermediate', estimatedDuration: 8 },
      { id: 'tech-trends', name: 'Technology Trends', category: 'Technology', difficulty: 'beginner', estimatedDuration: 7 },
      { id: 'global-economics', name: 'Global Economics', category: 'Economics', difficulty: 'advanced', estimatedDuration: 12 }
    ],
    recommendedStyles: ['news', 'debate', 'interview'],
    targetAudience: 'Informed citizens interested in current events'
  }
];

export const VOICE_COMMANDS = [
  'Repeat that section',
  'Explain that concept again',
  'Give me an example',
  'What\'s the main point?',
  'How does this apply in real life?',
  'Pause',
  'Continue',
  'Speed up',
  'Slow down'
];

export const BADGE_DEFINITIONS = [
  {
    id: 'style-explorer',
    name: 'Style Explorer',
    description: 'Try all 8 learning styles',
    icon: '🎭',
    criteria: { type: 'styles' as const, target: 8 },
    maxProgress: 8
  },
  {
    id: 'deep-diver',
    name: 'Deep Diver',
    description: 'Complete 5 related topics in sequence',
    icon: '🤿',
    criteria: { type: 'topics' as const, target: 5, condition: 'related' },
    maxProgress: 5
  },
  {
    id: 'polyglot',
    name: 'Polyglot',
    description: 'Learn same topic in 3+ languages',
    icon: '🌐',
    criteria: { type: 'languages' as const, target: 3 },
    maxProgress: 3
  },
  {
    id: 'consistency-champion',
    name: 'Consistency Champion',
    description: '7-day learning streak',
    icon: '🔥',
    criteria: { type: 'streak' as const, target: 7 },
    maxProgress: 7
  },
  {
    id: 'quick-learner',
    name: 'Quick Learner',
    description: 'Complete topic in under 5 minutes',
    icon: '⚡',
    criteria: { type: 'speed' as const, target: 5 },
    maxProgress: 1
  }
];

export const API_ENDPOINTS = {
  GEMINI_BASE_URL: 'https://generativelanguage.googleapis.com/v1beta',
  ELEVENLABS_BASE_URL: 'https://api.elevenlabs.io/v1'
};

export const DEFAULT_SETTINGS = {
  playbackSpeed: 1.0,
  volume: 0.8,
  autoPlay: false,
  darkMode: false,
  defaultLanguage: 'en',
  defaultStyle: 'podcast'
};
