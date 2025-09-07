'use client';

import { useState, useEffect } from 'react';
import { Eye, EyeOff, Key, Save, Trash2, AlertCircle, CheckCircle } from 'lucide-react';
import { getApiKeys, updateApiKey, removeApiKey } from '@/lib/storage';
import { ApiKeys } from '@/types';
import { toast } from 'react-hot-toast';

interface ApiKeySettingsProps {
  theme: 'cyberpunk' | 'gamified';
}

export default function ApiKeySettings({ theme }: ApiKeySettingsProps) {
  const [apiKeys, setApiKeys] = useState<ApiKeys>({});
  const [showKeys, setShowKeys] = useState<{ [key: string]: boolean }>({});
  const [tempKeys, setTempKeys] = useState<ApiKeys>({});
  const [saving, setSaving] = useState<{ [key: string]: boolean }>({});

  const themeConfig = {
    cyberpunk: {
      cardBg: 'bg-neutral-900/50',
      border: 'border-neutral-700',
      primaryText: 'text-orange-400',
      secondaryText: 'text-neutral-300',
      inputBg: 'bg-neutral-800',
      inputBorder: 'border-neutral-600',
      inputFocus: 'focus:border-orange-500',
      buttonPrimary: 'bg-orange-600 hover:bg-orange-700',
      buttonSecondary: 'bg-neutral-700 hover:bg-neutral-600',
      buttonDanger: 'bg-red-600 hover:bg-red-700',
      fontFamily: 'font-mono'
    },
    gamified: {
      cardBg: 'bg-white',
      border: 'border-gray-200',
      primaryText: 'text-green-600',
      secondaryText: 'text-gray-600',
      inputBg: 'bg-gray-50',
      inputBorder: 'border-gray-300',
      inputFocus: 'focus:border-green-500',
      buttonPrimary: 'bg-green-600 hover:bg-green-700',
      buttonSecondary: 'bg-gray-500 hover:bg-gray-600',
      buttonDanger: 'bg-red-600 hover:bg-red-700',
      fontFamily: 'font-sans'
    }
  };

  const config = themeConfig[theme];

  const apiServices = [
    {
      key: 'gemini' as const,
      name: 'Google Gemini AI',
      description: 'For content generation and AI learning assistance',
      placeholder: 'AIzaSy...',
      required: true
    },
    {
      key: 'elevenlabs' as const,
      name: 'ElevenLabs Voice',
      description: 'For text-to-speech voice synthesis',
      placeholder: 'sk_...',
      required: true
    },
    {
      key: 'newsapi' as const,
      name: 'News API',
      description: 'For real-time news content',
      placeholder: 'a2200ba8...',
      required: false
    }
  ];

  useEffect(() => {
    const loadedKeys = getApiKeys();
    setApiKeys(loadedKeys);
    setTempKeys(loadedKeys);
  }, []);

  const validateApiKey = (service: string, key: string): { isValid: boolean; message?: string } => {
    if (!key || key.trim() === '') {
      return { isValid: false, message: 'API key cannot be empty' };
    }

    const trimmedKey = key.trim();

    switch (service) {
      case 'elevenlabs':
        // ElevenLabs API keys typically start with 'sk_' and are around 50+ characters
        if (!trimmedKey.startsWith('sk_')) {
          return { isValid: false, message: 'ElevenLabs API keys should start with "sk_"' };
        }
        if (trimmedKey.length < 40) {
          return { isValid: false, message: 'ElevenLabs API key appears too short (should be 40+ characters)' };
        }
        break;
      case 'gemini':
        // Gemini API keys are typically 39 characters long and alphanumeric
        if (trimmedKey.length < 30) {
          return { isValid: false, message: 'Gemini API key appears too short (should be 30+ characters)' };
        }
        break;
      case 'newsapi':
        // NewsAPI keys are typically 32 characters long and alphanumeric
        if (trimmedKey.length < 30) {
          return { isValid: false, message: 'NewsAPI key appears too short (should be 30+ characters)' };
        }
        break;
    }

    return { isValid: true };
  };

  const handleKeyChange = (service: keyof ApiKeys, value: string) => {
    setTempKeys(prev => ({
      ...prev,
      [service]: value
    }));
  };

  const handleSaveKey = async (service: keyof ApiKeys) => {
    const key = tempKeys[service];
    if (!key || key.trim() === '') {
      toast.error(`Please enter a ${service} API key`);
      return;
    }

    const validation = validateApiKey(service, key);
    if (!validation.isValid) {
      toast.error(validation.message || 'Invalid API key format');
      return;
    }

    setSaving(prev => ({ ...prev, [service]: true }));
    
    try {
      updateApiKey(service, key.trim());
      setApiKeys(prev => ({ ...prev, [service]: key.trim() }));
      toast.success(`${service} API key saved successfully!`);
    } catch (error) {
      toast.error(`Failed to save ${service} API key`);
      console.error(`Error saving ${service} API key:`, error);
    } finally {
      setSaving(prev => ({ ...prev, [service]: false }));
    }
  };

  const handleRemoveKey = (service: keyof ApiKeys) => {
    try {
      removeApiKey(service);
      setApiKeys(prev => {
        const updated = { ...prev };
        delete updated[service];
        return updated;
      });
      setTempKeys(prev => {
        const updated = { ...prev };
        delete updated[service];
        return updated;
      });
      toast.success(`${service} API key removed`);
    } catch (error) {
      toast.error(`Failed to remove ${service} API key`);
      console.error(`Error removing ${service} API key:`, error);
    }
  };

  const toggleShowKey = (service: string) => {
    setShowKeys(prev => ({
      ...prev,
      [service]: !prev[service]
    }));
  };

  const maskKey = (key: string) => {
    if (!key) return '';
    if (key.length <= 8) return '*'.repeat(key.length);
    return key.substring(0, 4) + '*'.repeat(key.length - 8) + key.substring(key.length - 4);
  };

  const getKeyStatus = (service: keyof ApiKeys) => {
    const hasKey = !!apiKeys[service];
    const hasUnsavedChanges = tempKeys[service] !== apiKeys[service];
    
    if (hasUnsavedChanges) return 'modified';
    if (hasKey) return 'configured';
    return 'missing';
  };

  return (
    <div className={`border rounded-lg p-6 ${config.cardBg} ${config.border}`}>
      <div className="flex items-center gap-3 mb-6">
        <Key className={`w-6 h-6 ${config.primaryText}`} />
        <div>
          <h3 className={`text-lg font-semibold ${config.primaryText} ${config.fontFamily}`}>
            {theme === 'cyberpunk' ? 'API ACCESS PROTOCOLS' : 'API Key Management'}
          </h3>
          <p className={`text-sm ${config.secondaryText} ${config.fontFamily}`}>
            {theme === 'cyberpunk' 
              ? 'Configure neural network access credentials for system operations'
              : 'Manage your API keys for different services'
            }
          </p>
        </div>
      </div>

      <div className="space-y-6">
        {apiServices.map((service) => {
          const status = getKeyStatus(service.key);
          const currentKey = tempKeys[service.key] || '';
          const isLoading = saving[service.key];

          return (
            <div key={service.key} className={`border rounded-lg p-4 ${config.border}`}>
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className={`font-medium ${config.primaryText} ${config.fontFamily}`}>
                      {service.name}
                    </h4>
                    {status === 'configured' && (
                      <CheckCircle className="w-4 h-4 text-green-500" />
                    )}
                    {status === 'missing' && service.required && (
                      <AlertCircle className="w-4 h-4 text-red-500" />
                    )}
                    {status === 'modified' && (
                      <div className="w-2 h-2 bg-yellow-500 rounded-full" />
                    )}
                  </div>
                  <p className={`text-xs ${config.secondaryText}`}>
                    {service.description}
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="relative">
                  <input
                    type={showKeys[service.key] ? 'text' : 'password'}
                    value={currentKey}
                    onChange={(e) => handleKeyChange(service.key, e.target.value)}
                    placeholder={service.placeholder}
                    className={`w-full px-3 py-2 pr-10 rounded-md ${config.inputBg} ${config.inputBorder} ${config.inputFocus} ${config.secondaryText} ${config.fontFamily} text-sm border transition-colors`}
                  />
                  <button
                    type="button"
                    onClick={() => toggleShowKey(service.key)}
                    className={`absolute right-2 top-1/2 transform -translate-y-1/2 ${config.secondaryText} hover:${config.primaryText} transition-colors`}
                  >
                    {showKeys[service.key] ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>

                {apiKeys[service.key] && !showKeys[service.key] && (
                  <div className={`text-xs ${config.secondaryText} ${config.fontFamily}`}>
                    Current: {maskKey(apiKeys[service.key]!)}
                  </div>
                )}

                <div className="flex gap-2">
                  <button
                    onClick={() => handleSaveKey(service.key)}
                    disabled={isLoading || !tempKeys[service.key]?.trim() || tempKeys[service.key] === apiKeys[service.key]}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-white text-sm font-medium transition-all ${config.fontFamily} ${
                      isLoading || !tempKeys[service.key]?.trim() || tempKeys[service.key] === apiKeys[service.key]
                        ? 'bg-gray-400 cursor-not-allowed'
                        : config.buttonPrimary
                    }`}
                  >
                    {isLoading ? (
                      <div className="animate-spin rounded-full h-3 w-3 border border-white border-t-transparent" />
                    ) : (
                      <Save className="w-3 h-3" />
                    )}
                    {theme === 'cyberpunk' ? 'SAVE' : 'Save'}
                  </button>

                  {apiKeys[service.key] && (
                    <button
                      onClick={() => handleRemoveKey(service.key)}
                      className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-white text-sm font-medium transition-all ${config.fontFamily} ${config.buttonDanger}`}
                    >
                      <Trash2 className="w-3 h-3" />
                      {theme === 'cyberpunk' ? 'REMOVE' : 'Remove'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className={`mt-6 p-4 rounded-lg ${theme === 'cyberpunk' ? 'bg-orange-900/20 border border-orange-500/30' : 'bg-blue-50 border border-blue-200'}`}>
        <div className="flex items-start gap-3">
          <AlertCircle className={`w-5 h-5 mt-0.5 ${theme === 'cyberpunk' ? 'text-orange-400' : 'text-blue-600'}`} />
          <div>
            <h4 className={`font-medium mb-1 ${theme === 'cyberpunk' ? 'text-orange-400 font-mono' : 'text-blue-800'}`}>
              {theme === 'cyberpunk' ? 'SECURITY PROTOCOL' : 'Security Notice'}
            </h4>
            <p className={`text-sm ${theme === 'cyberpunk' ? 'text-orange-300 font-mono' : 'text-blue-700'}`}>
              API keys are stored locally in your browser and never sent to external servers. 
              Keep your keys secure and don't share them with others.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
