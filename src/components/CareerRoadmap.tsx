'use client';

import { useState, useEffect } from 'react';
import { ArrowLeft, ChevronDown, ChevronRight, BookOpen, Target, Users, Zap, TrendingUp, Crown } from 'lucide-react';

interface CareerRoadmapProps {
  roadmapId: string;
  roadmapType: 'role' | 'skill';
  onBack: () => void;
  theme: any;
}

export default function CareerRoadmap({ onBack, theme, roadmapId }: CareerRoadmapProps) {
  const [selectedRoadmap, setSelectedRoadmap] = useState<string | null>(null);
  const [expandedSections, setExpandedSections] = useState<string[]>([]);

  // Auto-select roadmap when roadmapId is provided
  useEffect(() => {
    if (roadmapId) {
      setSelectedRoadmap(roadmapId);
    }
  }, [roadmapId]);

  const toggleSection = (sectionId: string) => {
    setExpandedSections(prev => {
      if (prev.includes(sectionId)) {
        return prev.filter(id => id !== sectionId);
      } else {
        return [...prev, sectionId];
      }
    });
  };

  const roadmapData = {
    phases: [
      {
        id: 'phase-1',
        title: 'Phase 1: Foundation',
        icon: BookOpen,
        description: 'Establish core understanding of product management principles, roles, and responsibilities.',
        duration: '4 weeks',
        sections: [
          {
            title: 'What is Product Management?',
            content: 'Product management is the practice of strategically driving the development, market launch, and continual support and improvement of a company\'s products. Product managers serve as the bridge between business strategy, technology implementation, and user needs.',
            keyPoints: [
              'Understanding the product lifecycle from conception to retirement',
              'Recognizing the intersection of business, technology, and user experience',
              'Identifying stakeholder needs and requirements',
              'Learning the fundamental vocabulary and concepts'
            ]
          },
          {
            title: 'Product vs Project Management',
            content: 'Understanding the distinction between product and project management is crucial for career clarity and role effectiveness.',
            keyPoints: [
              'Product Management: Long-term vision, market needs, feature prioritization',
              'Project Management: Short-term delivery, timeline management, resource allocation',
              'Strategic vs tactical focus differences',
              'Ongoing optimization vs deliverable completion'
            ]
          },
          {
            title: 'Roles and Responsibilities',
            content: 'Modern product managers wear many hats and interface with multiple stakeholders across the organization.',
            keyPoints: [
              'Product strategy development and communication',
              'Market research and competitive analysis',
              'Feature definition and requirement specification',
              'Cross-functional team leadership and coordination',
              'Stakeholder management and alignment'
            ]
          },
          {
            title: 'Key Skills Development',
            content: 'Success in product management requires a diverse skill set spanning technical, business, and interpersonal domains.',
            keyPoints: [
              'Technical: Data analysis, software development understanding, UX principles',
              'Business: Strategic thinking, market analysis, financial modeling',
              'Interpersonal: Communication, leadership, negotiation, empathy',
              'Tools: Product management platforms, analytics, design software'
            ]
          }
        ]
      },
      {
        id: 'phase-2',
        title: 'Phase 2: Research & Strategy',
        icon: Target,
        description: 'Focus on market understanding, user research, and strategic thinking capabilities.',
        duration: '8 weeks',
        sections: [
          {
            title: 'Market Analysis Framework',
            content: 'Comprehensive market analysis provides the foundation for strategic product decisions.',
            keyPoints: [
              'Market Size and Growth: TAM, SAM, SOM analysis',
              'Industry Trends: Technological, regulatory, and social changes',
              'Competitive Landscape: Direct and indirect competitor analysis',
              'Market Segmentation: Customer group identification',
              'Opportunity Assessment: Gap analysis and potential evaluation'
            ]
          },
          {
            title: 'User Research Methodologies',
            content: 'Understanding user needs, behaviors, and preferences is critical for product success.',
            keyPoints: [
              'Quantitative Methods: Surveys, analytics, A/B testing, usage patterns',
              'Qualitative Methods: Interviews, focus groups, ethnographic studies',
              'User Persona Development: Fictional representations based on research',
              'Customer Journey Mapping: Understanding user interactions and touchpoints'
            ]
          },
          {
            title: 'Competitive Analysis',
            content: 'Systematic evaluation of competitors to identify opportunities and threats.',
            keyPoints: [
              'Direct and indirect competitor identification',
              'Feature comparison and gap analysis',
              'Pricing strategy and market positioning',
              'SWOT analysis and competitive advantages',
              'Market share and growth trajectory assessment'
            ]
          },
          {
            title: 'Vision & Mission Statement',
            content: 'Clear vision and mission statements provide direction and purpose for product development.',
            keyPoints: [
              'Vision: Inspirational, future-focused, time-bound goals',
              'Mission: Purpose, target audience, value proposition',
              'Alignment with company mission and values',
              'Communication and stakeholder buy-in strategies'
            ]
          }
        ]
      },
      {
        id: 'phase-3',
        title: 'Phase 3: Planning & Design',
        icon: Users,
        description: 'Translate research insights into actionable product strategies and development plans.',
        duration: '8 weeks',
        sections: [
          {
            title: 'Product Requirements',
            content: 'Product Requirements Documents (PRDs) serve as blueprints for product development efforts.',
            keyPoints: [
              'Overview: Product purpose and objectives',
              'User Stories: Feature requirements from user perspective',
              'Functional Requirements: Detailed feature specifications',
              'Non-functional Requirements: Performance, security, scalability',
              'Acceptance Criteria: Definition of completion standards'
            ]
          },
          {
            title: 'Product Roadmap',
            content: 'Product roadmaps communicate strategic direction and timeline for product development.',
            keyPoints: [
              'Strategic Roadmap: High-level themes and objectives',
              'Feature Roadmap: Specific capabilities and enhancements',
              'Technology Roadmap: Infrastructure and technical improvements',
              'Go-to-Market Roadmap: Launch and marketing activities',
              'Flexibility and regular review cycles'
            ]
          },
          {
            title: 'Wireframing & Prototyping',
            content: 'Wireframes and prototypes help visualize and test product concepts before development.',
            keyPoints: [
              'Low-fidelity: Basic structure and layout',
              'High-fidelity: Detailed design and interactions',
              'Interactive prototypes: Clickable and navigable',
              'Early validation and stakeholder alignment',
              'Cost and risk reduction benefits'
            ]
          },
          {
            title: 'Design Thinking',
            content: 'Design thinking is a human-centered approach to innovation and problem-solving.',
            keyPoints: [
              'Empathize: Understand user needs and context',
              'Define: Frame the problem clearly',
              'Ideate: Generate creative solutions',
              'Prototype: Build testable representations',
              'Test: Validate assumptions and gather feedback'
            ]
          }
        ]
      },
      {
        id: 'phase-4',
        title: 'Phase 4: Execution & Launch',
        icon: Zap,
        description: 'Bring products to market through effective development processes and go-to-market strategies.',
        duration: '12 weeks',
        sections: [
          {
            title: 'Agile Methodology',
            content: 'Product managers must understand and effectively participate in agile development processes.',
            keyPoints: [
              'Scrum Framework: Sprint planning, daily standups, reviews, retrospectives',
              'Kanban System: Visual workflow management and continuous delivery',
              'Product Backlog Management: Prioritization and refinement',
              'Cross-functional team collaboration and coordination',
              'Iterative development and continuous improvement'
            ]
          },
          {
            title: 'Minimum Viable Product',
            content: 'MVP development focuses on delivering core value with minimal features to validate assumptions.',
            keyPoints: [
              'Solves specific problems for target users',
              'Contains only essential features',
              'Enables learning and feedback collection',
              'Provides foundation for future development',
              'Hypothesis-driven development approach'
            ]
          },
          {
            title: 'Go-to-Market Strategy',
            content: 'Comprehensive planning ensures successful product launches and market adoption.',
            keyPoints: [
              'Target Audience: Segmentation and persona targeting',
              'Messaging: Value proposition and benefit communication',
              'Channels: Distribution and communication platforms',
              'Campaign Planning: Timeline, budget, resource allocation',
              'Success metrics and performance measurement'
            ]
          },
          {
            title: 'Release Strategies',
            content: 'Different release strategies enable controlled product launches and risk mitigation.',
            keyPoints: [
              'Big Bang: Complete feature set released simultaneously',
              'Phased Rollout: Gradual release to user segments',
              'Feature Flags: Controlled feature activation',
              'Dark Launch: Backend deployment without user visibility',
              'Risk assessment and contingency planning'
            ]
          }
        ]
      },
      {
        id: 'phase-5',
        title: 'Phase 5: Growth & Optimization',
        icon: TrendingUp,
        description: 'Measure product performance, optimize user experience, and scale successful products.',
        duration: '12 weeks',
        sections: [
          {
            title: 'Key Metrics (DAU, MAU)',
            content: 'Effective product management requires tracking and optimizing key metrics aligned with business objectives.',
            keyPoints: [
              'Daily Active Users (DAU): Users engaging daily',
              'Monthly Active Users (MAU): Users engaging monthly',
              'Session Duration: Average time per session',
              'Session Frequency: Sessions per user per period',
              'Feature Adoption: Percentage utilizing specific features'
            ]
          },
          {
            title: 'North Star Metric',
            content: 'The North Star Metric represents the single most important measure of product success and growth.',
            keyPoints: [
              'Reflects core product value delivery',
              'Measurable and trackable over time',
              'Aligned with business objectives',
              'Understandable across organization',
              'Influenced by team actions and decisions'
            ]
          },
          {
            title: 'Data-Driven Decisions',
            content: 'Product managers must leverage data analytics to guide strategic decisions and improvements.',
            keyPoints: [
              'Descriptive Analytics: What happened?',
              'Diagnostic Analytics: Why did it happen?',
              'Predictive Analytics: What will happen?',
              'Prescriptive Analytics: What should we do?',
              'A/B testing and experimentation methodology'
            ]
          },
          {
            title: 'Stakeholder Management',
            content: 'Understanding and managing stakeholder relationships is critical for product success.',
            keyPoints: [
              'Stakeholder mapping and engagement strategies',
              'Cross-functional team leadership without authority',
              'Communication excellence and alignment',
              'Expectation management and feedback integration',
              'Influence through expertise and relationships'
            ]
          }
        ]
      },
      {
        id: 'phase-6',
        title: 'Phase 6: Advanced Skills',
        icon: Crown,
        description: 'Develop senior-level capabilities including strategic leadership and portfolio management.',
        duration: '8 weeks',
        sections: [
          {
            title: 'Scaling Products',
            content: 'Managing growth requires strategic thinking and resource optimization across product portfolio.',
            keyPoints: [
              'Portfolio Strategy: Assessment, alignment, resource allocation',
              'Platform Thinking: Ecosystem development and network effects',
              'Scalability planning and infrastructure considerations',
              'International expansion and localization strategies',
              'Partnership and integration opportunities'
            ]
          },
          {
            title: 'Leadership & Influence',
            content: 'Senior product managers must develop and lead high-performing teams effectively.',
            keyPoints: [
              'Team Development: Talent acquisition and skill building',
              'Influence Without Authority: Expertise, relationships, coalitions',
              'Emotional Intelligence: Self-awareness, empathy, social skills',
              'Change Management: Leading transformation initiatives',
              'Mentorship and knowledge sharing responsibilities'
            ]
          },
          {
            title: 'Portfolio Management',
            content: 'Managing multiple products requires strategic thinking and optimization across the portfolio.',
            keyPoints: [
              'Product lifecycle stage management',
              'Investment prioritization and ROI optimization',
              'Cannibalization risk assessment and mitigation',
              'Market positioning and differentiation strategies',
              'Synergy identification and cross-product opportunities'
            ]
          },
          {
            title: 'Risk Management',
            content: 'Advanced risk management ensures product sustainability and stakeholder confidence.',
            keyPoints: [
              'Risk identification and assessment frameworks',
              'Contingency planning and response procedures',
              'Market, technical, and resource risk categories',
              'Mitigation strategies and monitoring systems',
              'Crisis management and recovery planning'
            ]
          }
        ]
      }
    ],
    tools: [
      'ProductBoard - Customer-driven roadmaps',
      'Aha! - Strategic roadmapping with goal alignment',
      'Jira - Agile development and issue tracking',
      'Google Analytics - Web and mobile app analytics',
      'Figma - Collaborative interface design',
      'Amplitude - Product analytics and user journey analysis'
    ],
    resources: [
      '"Inspired" by Marty Cagan - Product management principles',
      '"The Lean Startup" by Eric Ries - Lean methodology',
      '"Crossing the Chasm" by Geoffrey Moore - Technology adoption',
      'ProductCon - Global product management conference',
      'The Product Folks - Community-driven events',
      'Product School - Certificate programs'
    ]
  };

  if (!selectedRoadmap) {
    return (
      <div className="space-y-6">
        {/* Header */}
        <div className={`${theme.cardBg} border ${theme.border} rounded-lg p-6`}>
          <div className="flex items-center gap-4 mb-4">
            <button
              onClick={onBack}
              className={`flex items-center gap-2 px-3 py-2 ${theme.inputBg} border ${theme.inputBorder} rounded ${theme.bodyText} ${theme.fontFamily} text-sm hover:${theme.hoverTab} transition-colors`}
            >
              <ArrowLeft className="w-4 h-4" />
              {theme.fontFamily === 'font-mono' ? 'RETURN TO PROTOCOLS' : 'Back to Roadmaps'}
            </button>
          </div>
          
          <h3 className={`text-lg font-semibold ${theme.primaryText} ${theme.fontFamily} mb-6`}>
            {theme.fontFamily === 'font-mono' ? 'CAREER PROTOCOL CENTER' : 'Career Roadmap Center'}
          </h3>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className={`${theme.cardBg} border ${theme.border} rounded-lg p-6`}>
        <div className="flex items-center gap-4 mb-4">
          <button
            onClick={onBack}
            className={`flex items-center gap-2 px-3 py-2 ${theme.inputBg} border ${theme.inputBorder} rounded ${theme.bodyText} ${theme.fontFamily} text-sm hover:${theme.hoverTab} transition-colors`}
          >
            <ArrowLeft className="w-4 h-4" />
            {theme.fontFamily === 'font-mono' ? 'RETURN TO SELECTION' : 'Back to Selection'}
          </button>
        </div>
        
        <div className="text-center mb-6">
          <h1 className={`text-2xl font-bold ${theme.primaryText} ${theme.fontFamily} mb-2`}>
            {theme.fontFamily === 'font-mono' ? 'PRODUCT MANAGER PROTOCOL GUIDE' : 'The Complete Product Manager Roadmap Guide'}
          </h1>
          <p className={`${theme.secondaryText} ${theme.fontFamily}`}>
            {theme.fontFamily === 'font-mono' 
              ? 'A comprehensive 52-week tactical implementation guide for career development'
              : 'A comprehensive implementation guide for career development'
            }
          </p>
        </div>
      </div>

      {/* Phases */}
      {roadmapData.phases.map((phase, index) => {
        const IconComponent = phase.icon;
        const isExpanded = expandedSections.includes(phase.id);
        
        return (
          <div key={phase.id} className={`${theme.cardBg} border ${theme.border} rounded-lg overflow-hidden`}>
            {/* Phase Header */}
            <button
              onClick={() => toggleSection(phase.id)}
              className={`w-full p-6 text-left hover:${theme.hoverTab} transition-colors`}
            >
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-lg ${theme.fontFamily === 'font-mono' ? 'bg-orange-500/20 border border-orange-500/30' : 'bg-green-500/20 border border-green-500/30'} flex items-center justify-center`}>
                  <IconComponent className={`w-6 h-6 ${theme.fontFamily === 'font-mono' ? 'text-orange-500' : 'text-green-500'}`} />
                </div>
                <div className="flex-1">
                  <h3 className={`text-lg font-semibold ${theme.primaryText} ${theme.fontFamily} mb-1`}>
                    {phase.title}
                  </h3>
                  <p className={`text-sm ${theme.secondaryText} ${theme.fontFamily} mb-2`}>
                    {phase.description}
                  </p>
                  <div className={`text-xs ${theme.fontFamily === 'font-mono' ? 'text-orange-400' : 'text-green-600'} ${theme.fontFamily}`}>
                    Duration: {phase.duration}
                  </div>
                </div>
                <div className={`${theme.secondaryText}`}>
                  {isExpanded ? <ChevronDown className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
                </div>
              </div>
            </button>

            {/* Phase Content */}
            {isExpanded && (
              <div className={`border-t ${theme.border} p-6 space-y-6`}>
                {phase.sections.map((section, sectionIndex) => (
                  <div key={sectionIndex} className={`${theme.inputBg} border ${theme.inputBorder} rounded-lg p-4`}>
                    <h4 className={`font-semibold ${theme.primaryText} ${theme.fontFamily} mb-3`}>
                      {section.title}
                    </h4>
                    <p className={`text-sm ${theme.secondaryText} ${theme.fontFamily} mb-4 leading-relaxed`}>
                      {section.content}
                    </p>
                    <div className="space-y-2">
                      <h5 className={`text-xs font-semibold ${theme.primaryText} ${theme.fontFamily} uppercase tracking-wider`}>
                        {theme.fontFamily === 'font-mono' ? 'KEY TACTICAL POINTS:' : 'Key Learning Points:'}
                      </h5>
                      <ul className="space-y-1">
                        {section.keyPoints.map((point, pointIndex) => (
                          <li key={pointIndex} className={`text-sm ${theme.secondaryText} ${theme.fontFamily} flex items-start gap-2`}>
                            <span className={`${theme.fontFamily === 'font-mono' ? 'text-orange-500' : 'text-green-500'} mt-1`}>•</span>
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}

      {/* Tools & Resources */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Essential Tools */}
        <div className={`${theme.cardBg} border ${theme.border} rounded-lg p-6`}>
          <h3 className={`text-lg font-semibold ${theme.primaryText} ${theme.fontFamily} mb-4`}>
            {theme.fontFamily === 'font-mono' ? 'ESSENTIAL TACTICAL TOOLS' : 'Essential Tools & Technologies'}
          </h3>
          <ul className="space-y-2">
            {roadmapData.tools.map((tool, index) => (
              <li key={index} className={`text-sm ${theme.secondaryText} ${theme.fontFamily} flex items-start gap-2`}>
                <span className={`${theme.fontFamily === 'font-mono' ? 'text-orange-500' : 'text-green-500'} mt-1`}>•</span>
                <span>{tool}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Learning Resources */}
        <div className={`${theme.cardBg} border ${theme.border} rounded-lg p-6`}>
          <h3 className={`text-lg font-semibold ${theme.primaryText} ${theme.fontFamily} mb-4`}>
            {theme.fontFamily === 'font-mono' ? 'LEARNING RESOURCES' : 'Learning Resources'}
          </h3>
          <ul className="space-y-2">
            {roadmapData.resources.map((resource, index) => (
              <li key={index} className={`text-sm ${theme.secondaryText} ${theme.fontFamily} flex items-start gap-2`}>
                <span className={`${theme.fontFamily === 'font-mono' ? 'text-orange-500' : 'text-green-500'} mt-1`}>•</span>
                <span>{resource}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
