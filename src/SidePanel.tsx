import { useState, useEffect } from 'react';
import QuickActions from './QuickActions';
import ResponseDisplay from './ResponseDisplay';
import Settings from './Settings';
import StatusBadge from './StatusBadge';
import HistoryList from './HistoryList';
import { analyzeScreenshot, analyzeTextPrompt } from './aiService';
import { saveToHistory, HistoryItem } from './historyService';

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
  const [usageCount, setUsageCount] = useState(0);
  const [historyRefresh, setHistoryRefresh] = useState(0);
  const [productBrief, setProductBrief] = useState('');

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

    const loadUsageCount = async () => {
      const today = new Date().toISOString().split('T')[0];
      const result = await chrome.storage.local.get(['usageDate', 'usageCount']);

      if (result.usageDate === today) {
        setUsageCount(Number(result.usageCount) || 0);
      } else {
        await chrome.storage.local.set({ usageDate: today, usageCount: 0 });
        setUsageCount(0);
      }
    };

    loadScreenshot();
    checkApiKey();
    loadUsageCount();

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
      if (changes.usageCount) {
        setUsageCount(Number(changes.usageCount.newValue) || 0);
      }
    };

    chrome.storage.local.onChanged.addListener(handleLocalStorageChange);

    return () => {
      chrome.storage.session.onChanged.removeListener(handleStorageChange);
      chrome.storage.local.onChanged.removeListener(handleLocalStorageChange);
    };
  }, []);

  const incrementUsage = async () => {
    const today = new Date().toISOString().split('T')[0];
    const result = await chrome.storage.local.get(['usageDate', 'usageCount']);

    if (result.usageDate === today) {
      const newCount = (Number(result.usageCount) || 0) + 1;
      await chrome.storage.local.set({ usageCount: newCount });
      setUsageCount(newCount);
    } else {
      await chrome.storage.local.set({ usageDate: today, usageCount: 1 });
      setUsageCount(1);
    }
  };

  const getProviderAndKey = async () => {
    const settings = await chrome.storage.local.get(['aiProvider', 'apiKey']);
    return {
      provider: (settings.aiProvider || 'anthropic') as 'openai' | 'anthropic',
      apiKey: settings.apiKey as string
    };
  };

  const runAndStoreResult = async (prompt: string, mode: 'screenshot' | 'text') => {
    const { provider, apiKey } = await getProviderAndKey();

    if (!apiKey) {
      setResponse('⚠️ API key not found. Please check Settings.');
      setStatus('error');
      return;
    }

    const result = mode === 'screenshot' && screenshot
      ? await analyzeScreenshot(screenshot, prompt, provider, apiKey)
      : await analyzeTextPrompt(prompt, provider, apiKey);

    if (result.success && result.response) {
      setResponse(result.response);
      setStatus('ready');
      await incrementUsage();
      await saveToHistory(mode === 'screenshot' ? prompt : 'PRD Builder', prompt, result.response);
      setHistoryRefresh((prev) => prev + 1);
    } else {
      setResponse(`❌ Error: ${result.error || 'Failed to get response'}`);
      setStatus('error');
    }
  };

  const handleQuestionSubmit = async (prompt: string) => {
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
      await runAndStoreResult(prompt, 'screenshot');
    } catch (error) {
      console.error('Error calling AI:', error);
      setResponse(`❌ Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
      setStatus('error');
    } finally {
      setAiLoading(false);
    }
  };

  const handleGeneratePrd = async () => {
    if (!hasApiKey) {
      setResponse('⚠️ Please configure your API key in Settings first.');
      setStatus('error');
      return;
    }

    if (!productBrief.trim()) {
      setResponse('⚠️ Add a short product brief before generating a PRD.');
      setStatus('error');
      return;
    }

    const prdPrompt = `You are a senior product manager.
Create a complete PRD + MVP plan in markdown for this product brief:\n\n${productBrief.trim()}\n\nRequirements:
- Hebrew-first support (RTL), since most docs are Hebrew.
- Grounded outputs only from uploaded files.
- 100% quote fidelity for direct quotes.
- Chat box supports modify/add/rewrite while preserving citations.
- Include: problem, goals/non-goals, personas, user stories, scope, requirements, architecture, API contracts, metrics, risks, timeline, acceptance criteria.
- Provide implementation-ready sections with P0/P1 priorities.`;

    setAiLoading(true);
    setResponse(null);
    setStatus('loading');

    try {
      await runAndStoreResult(prdPrompt, 'text');
    } catch (error) {
      console.error('Error generating PRD:', error);
      setResponse(`❌ Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
      setStatus('error');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="w-full min-h-screen bg-[#0B0F19] p-3 flex flex-col gap-3">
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
      </header>

      <section className="flex flex-col gap-2">
        <div className="flex items-center gap-2 p-3 border border-gray-800 bg-gray-900/65 rounded-xl">
          <input
            type="text"
            value={customPrompt}
            onChange={(e) => setCustomPrompt(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && customPrompt.trim() && !aiLoading) {
                handleQuestionSubmit(customPrompt);
                setCustomPrompt('');
              }
            }}
            placeholder={aiLoading ? '' : 'Ask AI about the screenshot...'}
            disabled={aiLoading || !hasApiKey}
            className="flex-1 bg-transparent border-none outline-none text-sm"
            style={{ color: '#FFFFFF' }}
          />
          <button
            key={aiLoading ? 'loading' : 'ready'}
            onClick={() => {
              if (aiLoading || !customPrompt.trim()) return;
              handleQuestionSubmit(customPrompt);
              setCustomPrompt('');
            }}
            disabled={!hasApiKey}
            style={{
              padding: '8px 12px',
              borderRadius: '8px',
              background: aiLoading ? '#FFFFFF' : 'linear-gradient(135deg, #3b82f6, #84F5C8)',
              color: aiLoading ? '#000000' : '#0B0F19',
              fontWeight: 'bold',
              fontSize: '0.75rem',
              opacity: (!hasApiKey || (!customPrompt.trim() && !aiLoading)) ? 0.5 : 1,
              cursor: 'pointer',
              border: 'none'
            }}
          >
            {aiLoading ? '✓' : 'Send'}
          </button>
        </div>
      </section>

      <section className="border border-blue-800/50 bg-blue-950/30 rounded-xl p-3 flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <div className="text-sm font-semibold text-blue-200">PRD Builder (new)</div>
          <span className="text-[11px] text-blue-300/80">No screenshot required</span>
        </div>
        <textarea
          value={productBrief}
          onChange={(e) => setProductBrief(e.target.value)}
          placeholder="Describe the product you want to build..."
          disabled={aiLoading || !hasApiKey}
          rows={3}
          className="w-full rounded-lg bg-[#0B0F19] border border-blue-900/50 px-3 py-2 text-sm text-gray-100 focus:outline-none focus:border-blue-500 resize-none"
        />
        <button
          onClick={handleGeneratePrd}
          disabled={aiLoading || !hasApiKey || !productBrief.trim()}
          className="px-3 py-2 rounded-lg bg-blue-500/90 text-white text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed hover:bg-blue-500 transition-colors"
          type="button"
        >
          Generate PRD + MVP
        </button>
      </section>

      {screenshot && (
        <div className="border border-gray-800 bg-gray-900/55 rounded-xl p-2">
          <img
            src={screenshot}
            alt="Captured screenshot"
            className="w-full h-auto rounded-lg border border-gray-700 max-h-32 object-contain"
          />
        </div>
      )}

      <section className="mb-3">
        <label className="block text-xs font-medium text-gray-400 mb-2">Quick Actions:</label>
        <QuickActions
          onActionClick={handleQuestionSubmit}
          disabled={aiLoading || !hasApiKey}
        />
      </section>

      <section className="border border-gray-800 bg-gray-900/55 rounded-xl p-3 flex flex-col min-h-[200px] max-h-[400px]">
        <div className="flex justify-between items-center mb-2">
          <div className="font-bold text-sm text-gray-100">AI Result</div>
          <StatusBadge status={status} />
        </div>
        <ResponseDisplay response={response} loading={aiLoading} />
      </section>

      <div className="bg-[#0B0F19] border-t border-gray-800 pt-3 pb-2">
        <div className="flex items-center justify-between text-xs">
          <span className="text-gray-400">💡 {usageCount} {usageCount === 1 ? 'analysis' : 'analyses'} today</span>
          <span className="text-gray-600">Resets daily</span>
        </div>
      </div>

      <HistoryList
        onItemClick={(item: HistoryItem) => {
          setResponse(item.response);
          setStatus('ready');
        }}
        refreshTrigger={historyRefresh}
      />

      {showSettings && <Settings onClose={() => setShowSettings(false)} />}
    </div>
  );
}

export default SidePanel;
