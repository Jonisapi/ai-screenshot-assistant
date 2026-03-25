import { useState, useEffect, useRef } from 'react';
import QuickActions from './QuickActions';
import ResponseDisplay from './ResponseDisplay';
import Settings from './Settings';
import StatusBadge from './StatusBadge';
import HistoryList from './HistoryList';
import { analyzeScreenshot } from './aiService';
import { saveToHistory, HistoryItem } from './historyService';

type Status = 'idle' | 'loading' | 'ready' | 'error';

const STORAGE_PROVIDER_KEY = 'ai_assistant_provider';
const STORAGE_APIKEY_KEY = 'ai_assistant_apikey';
const STORAGE_USAGE_DATE_KEY = 'ai_assistant_usage_date';
const STORAGE_USAGE_COUNT_KEY = 'ai_assistant_usage_count';

function SidePanel() {
  const [screenshot, setScreenshot] = useState<string | null>(null);
  const [response, setResponse] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [hasApiKey, setHasApiKey] = useState(false);
  const [status, setStatus] = useState<Status>('idle');
  const [customPrompt, setCustomPrompt] = useState('');
  const [aiProvider, setAiProvider] = useState<'openai' | 'anthropic'>('anthropic');
  const [usageCount, setUsageCount] = useState(0);
  const [historyRefresh, setHistoryRefresh] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const apiKey = localStorage.getItem(STORAGE_APIKEY_KEY);
    const provider = localStorage.getItem(STORAGE_PROVIDER_KEY) as 'openai' | 'anthropic' | null;
    setHasApiKey(!!apiKey);
    if (provider) setAiProvider(provider);

    const today = new Date().toISOString().split('T')[0];
    const usageDate = localStorage.getItem(STORAGE_USAGE_DATE_KEY);
    if (usageDate === today) {
      setUsageCount(Number(localStorage.getItem(STORAGE_USAGE_COUNT_KEY)) || 0);
    } else {
      localStorage.setItem(STORAGE_USAGE_DATE_KEY, today);
      localStorage.setItem(STORAGE_USAGE_COUNT_KEY, '0');
      setUsageCount(0);
    }
  }, []);

  const handleSettingsClose = () => {
    const apiKey = localStorage.getItem(STORAGE_APIKEY_KEY);
    const provider = localStorage.getItem(STORAGE_PROVIDER_KEY) as 'openai' | 'anthropic' | null;
    setHasApiKey(!!apiKey);
    if (provider) setAiProvider(provider);
    setShowSettings(false);
  };

  const loadImageFile = (file: File) => {
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      setScreenshot(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) loadImageFile(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) loadImageFile(file);
  };

  const incrementUsage = () => {
    const today = new Date().toISOString().split('T')[0];
    const usageDate = localStorage.getItem(STORAGE_USAGE_DATE_KEY);
    if (usageDate === today) {
      const newCount = (Number(localStorage.getItem(STORAGE_USAGE_COUNT_KEY)) || 0) + 1;
      localStorage.setItem(STORAGE_USAGE_COUNT_KEY, String(newCount));
      setUsageCount(newCount);
    } else {
      localStorage.setItem(STORAGE_USAGE_DATE_KEY, today);
      localStorage.setItem(STORAGE_USAGE_COUNT_KEY, '1');
      setUsageCount(1);
    }
  };

  const handleQuestionSubmit = async (prompt: string) => {
    if (!screenshot) {
      setResponse('⚠️ Please upload a screenshot first.');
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
      const provider = (localStorage.getItem(STORAGE_PROVIDER_KEY) || 'anthropic') as 'openai' | 'anthropic';
      const apiKey = localStorage.getItem(STORAGE_APIKEY_KEY) || '';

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
        incrementUsage();
        await saveToHistory(prompt, prompt, result.response);
        setHistoryRefresh(prev => prev + 1);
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
    <div className="w-full min-h-screen bg-[#0B0F19] p-3 flex flex-col gap-3">
      <header className="flex items-center justify-between p-3 border border-gray-800 bg-gray-900/70 rounded-xl shadow-lg">
        <div className="flex gap-3 items-center">
          <div>
            <div className="font-bold text-sm text-gray-100">AI Screenshot Assistant</div>
            <div className="text-xs text-gray-400">Upload a screenshot &amp; ask AI</div>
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

      {/* Upload Zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded-xl p-4 flex flex-col items-center justify-center cursor-pointer transition-colors ${
          isDragging
            ? 'border-blue-400 bg-blue-900/20'
            : 'border-gray-700 bg-gray-900/40 hover:border-gray-500'
        }`}
        style={{ minHeight: '80px' }}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />
        <span className="text-gray-400 text-sm">
          {screenshot ? '🖼️ Click or drag to replace image' : '📂 Click or drag & drop a screenshot'}
        </span>
      </div>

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
            placeholder={aiLoading ? '' : 'Ask AI...'}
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

      {screenshot && (
        <div className="border border-gray-800 bg-gray-900/55 rounded-xl p-2">
          <img
            src={screenshot}
            alt="Uploaded screenshot"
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

      {showSettings && <Settings onClose={handleSettingsClose} />}
    </div>
  );
}

export default SidePanel;
