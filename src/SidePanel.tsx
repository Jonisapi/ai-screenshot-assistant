import { useState, useEffect } from 'react';
import QuickActions from './QuickActions';
import ResponseDisplay from './ResponseDisplay';
import Settings from './Settings';
import StatusBadge from './StatusBadge';

import { analyzeScreenshot } from './aiService';

type Status = 'idle' | 'loading' | 'ready' | 'error';

function SidePanel() {
  const [screenshot, setScreenshot] = useState<string | null>(null);
  const [, setLoading] = useState(true);
  const [response, setResponse] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [hasApiKey, setHasApiKey] = useState(false);
  const [status, setStatus] = useState<Status>('idle');
  const [customPrompt, setCustomPrompt] = useState('');
  const [aiProvider, setAiProvider] = useState<'openai' | 'anthropic'>('anthropic');

  useEffect(() => {
    const loadScreenshot = async () => {
      try {
        const result = await chrome.storage.session.get(['screenshot']);
        if (result.screenshot) {
          setScreenshot(result.screenshot as string);
        }
        setLoading(false);
      } catch (error) {
        console.error('Error loading screenshot:', error);
        setLoading(false);
      }
    };

    const checkApiKey = async () => {
      const result = await chrome.storage.local.get(['apiKey', 'aiProvider']);
      setHasApiKey(!!result.apiKey);
      if (result.aiProvider) setAiProvider(result.aiProvider as 'openai' | 'anthropic');
    };

    loadScreenshot();
    checkApiKey();

    const handleStorageChange = (changes: { [key: string]: chrome.storage.StorageChange }) => {
      if (changes.screenshot) {
        setScreenshot(changes.screenshot.newValue as string);
      }
    };

    chrome.storage.session.onChanged.addListener(handleStorageChange);

    const handleLocalStorageChange = (changes: { [key: string]: chrome.storage.StorageChange }) => {
      if (changes.apiKey) {
        setHasApiKey(!!changes.apiKey.newValue);
      }
      if (changes.aiProvider) {
        setAiProvider(changes.aiProvider.newValue as 'openai' | 'anthropic');
      }
    };

    chrome.storage.local.onChanged.addListener(handleLocalStorageChange);

    return () => {
      chrome.storage.session.onChanged.removeListener(handleStorageChange);
      chrome.storage.local.onChanged.removeListener(handleLocalStorageChange);
    };
  }, []);const handleQuestionSubmit = async (prompt: string) => {
    if (!screenshot) {
      setResponse('⚠️ Please capture a screenshot first.');
      setStatus('error');
      return;
    }

    if (!hasApiKey) {
      setResponse('⚠️ Please configure your API key in Settings first.');
      setStatus('error');
      return;
    }

    setAiLoading(true);
    setResponse(null);
    setStatus('loading');

    try {
      const settings = await chrome.storage.local.get(['aiProvider', 'apiKey']);
      const provider = (settings.aiProvider || 'anthropic') as 'openai' | 'anthropic';
      const apiKey = settings.apiKey as string;

      if (!apiKey) {
        setResponse('⚠️ API key not found. Please check Settings.');
        setAiLoading(false);
        setStatus('error');
        return;
      }

      const result = await analyzeScreenshot(screenshot, prompt, provider, apiKey);

      if (result.success && result.response) {
        setResponse(result.response);
        setStatus('ready');
      } else {
        setResponse(`❌ Error: ${result.error || 'Failed to get response'}`);
        setStatus('error');
      }
    } catch (error) {
      console.error('Error calling AI:', error);
      setResponse(`❌ Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
      setStatus('error');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="w-full h-screen bg-[#0B0F19] p-3 flex flex-col gap-3 overflow-auto">
      <header className="flex items-center justify-between p-3 border border-gray-800 bg-gray-900/70 rounded-xl shadow-lg">
        <div className="flex gap-3 items-center">
          <div>
            <div className="font-bold text-sm text-gray-100">AI Screenshot Assistant</div>
            <div className="text-xs text-gray-400">Ask about this screen</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs px-2 py-1 rounded bg-green-500/20 text-green-400 border border-green-500/30">
            {hasApiKey ? (aiProvider === 'anthropic' ? 'Claude' : 'GPT-4') : 'No API'}
          </span>
          <button
            onClick={() => setShowSettings(true)}
            className="w-9 h-9 rounded-lg border border-gray-800 bg-transparent text-gray-200 hover:border-blue-400/60 transition-colors"
            title="Settings"
          >
            ⚙️
          </button>
        </div>
      </header><section className="flex flex-col gap-2">
        <div className="flex items-center gap-2 p-3 border border-gray-800 bg-gray-900/65 rounded-xl">
          <input
            type="text"
            value={customPrompt}
            onChange={(e) => setCustomPrompt(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && customPrompt.trim()) {
                handleQuestionSubmit(customPrompt);
                setCustomPrompt('');
              }
            }}
            placeholder="Ask AI..."
            disabled={aiLoading || !hasApiKey}
            className="flex-1 bg-transparent border-none outline-none !text-white text-sm"
            style={{ color: '#FFFFFF' }}
          />
          <button
            onClick={() => {
              if (customPrompt.trim()) {
                handleQuestionSubmit(customPrompt);
                setCustomPrompt('');
              }
            }}
            disabled={aiLoading || !hasApiKey || !customPrompt.trim()}
            className="px-3 py-2 rounded-lg bg-gradient-to-r from-blue-500 to-green-400 text-gray-900 font-bold text-xs disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Send
          </button>
        </div>
      </section>

      {screenshot && (
        <div className="border border-gray-800 bg-gray-900/55 rounded-xl p-2">
          <img 
            src={screenshot} 
            alt="Captured screenshot" 
            className="w-full h-auto rounded-lg border border-gray-700 max-h-32 object-contain"
          />
        </div>
      )}<section className="mb-3">
      <label className="block text-xs font-medium text-gray-400 mb-2">Quick Actions:</label>
      <div className="grid grid-cols-2 gap-3">
        <QuickActions 
          onActionClick={handleQuestionSubmit}
          disabled={aiLoading || !hasApiKey}
        />
      </div>
    </section>

    <section className="border border-gray-800 bg-gray-900/55 rounded-xl p-3 flex-1 flex flex-col">
      <div className="flex justify-between items-center mb-2">
        <div className="font-bold text-sm text-gray-100">AI Result</div>
        <StatusBadge status={status} />
      </div>
      <ResponseDisplay response={response} loading={aiLoading} />
    </section>

    {showSettings && <Settings onClose={() => setShowSettings(false)} />}
  </div>
);
}

export default SidePanel;