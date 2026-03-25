import { useState, useEffect } from 'react';

interface SettingsProps {
  onClose: () => void;
}

type AIProvider = 'openai' | 'anthropic';

const STORAGE_PROVIDER_KEY = 'ai_assistant_provider';
const STORAGE_APIKEY_KEY = 'ai_assistant_apikey';

function Settings({ onClose }: SettingsProps) {
  const [provider, setProvider] = useState<AIProvider>('anthropic');
  const [apiKey, setApiKey] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [showConfirmClear, setShowConfirmClear] = useState(false);

  useEffect(() => {
    const savedProvider = localStorage.getItem(STORAGE_PROVIDER_KEY) as AIProvider | null;
    const savedApiKey = localStorage.getItem(STORAGE_APIKEY_KEY);
    if (savedProvider) setProvider(savedProvider);
    if (savedApiKey) setApiKey(savedApiKey);
  }, []);

  const handleSave = () => {
    setSaving(true);
    localStorage.setItem(STORAGE_PROVIDER_KEY, provider);
    localStorage.setItem(STORAGE_APIKEY_KEY, apiKey);
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleClearConfirmed = () => {
    setApiKey('');
    setShowConfirmClear(false);
  };

  const buttonStyle = (isActive: boolean) => ({
    padding: '12px 16px',
    borderRadius: '8px',
    border: isActive ? '2px solid #10b981' : '2px solid #374151',
    backgroundColor: isActive ? 'rgba(16, 185, 129, 0.2)' : 'rgba(31, 41, 55, 0.5)',
    color: isActive ? '#34d399' : '#e5e7eb',
    transition: 'all 0.2s',
    cursor: 'pointer',
    fontWeight: '500'
  });

  return (
    <>
      <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
        <div className="bg-[#151A24] border border-gray-800 rounded-xl shadow-2xl p-6 w-full max-w-md">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-100">Settings</h2>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-200 text-xl w-8 h-8">
              ✕
            </button>
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-300 mb-3">AI Provider:</label>
            <div className="grid grid-cols-2 gap-2">
              <button onClick={() => setProvider('anthropic')} style={buttonStyle(provider === 'anthropic')}>
                <div>Claude</div>
                <div style={{ fontSize: '0.75rem', opacity: 0.7 }}>Anthropic</div>
              </button>
              <button onClick={() => setProvider('openai')} style={buttonStyle(provider === 'openai')}>
                <div>GPT-4</div>
                <div style={{ fontSize: '0.75rem', opacity: 0.7 }}>OpenAI</div>
              </button>
            </div>
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-300 mb-2">API Key:</label>
            <div className="flex gap-2">
              <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder={`Enter your ${provider === 'anthropic' ? 'Anthropic' : 'OpenAI'} API key`}
                className="flex-1 px-3 py-2 border border-gray-700 bg-gray-800/50 text-gray-100 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              />
              {apiKey && (
                <button
                  onClick={() => setShowConfirmClear(true)}
                  className="px-3 py-2 border border-red-600/50 bg-red-900/20 text-red-400 rounded-lg hover:bg-red-900/40 transition-colors text-sm"
                >
                  Clear
                </button>
              )}
            </div>
            <p className="text-xs text-gray-500 mt-1">
              {provider === 'anthropic' ? 'Get from: console.anthropic.com' : 'Get from: platform.openai.com/api-keys'}
            </p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={handleSave}
              disabled={!apiKey || saving}
              className="flex-1 px-4 py-2 bg-gradient-to-r from-blue-500 to-green-400 text-gray-900 rounded-lg hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity font-bold"
            >
              {saving ? 'Saving...' : saved ? '✓ Saved!' : 'Save Settings'}
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2 border border-gray-700 bg-gray-800/50 text-gray-200 rounded-lg hover:border-gray-600 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>

      {showConfirmClear && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-[60] p-4">
          <div className="bg-[#151A24] border border-red-600/50 rounded-xl shadow-2xl p-6 w-full max-w-sm">
            <h3 className="text-lg font-bold text-red-400 mb-3">⚠️ Clear API Key?</h3>
            <p className="text-gray-300 text-sm mb-6">
              Are you sure you want to clear your API key? You will need to enter it again to use AI features.
            </p>
            <div className="flex gap-2">
              <button
                onClick={handleClearConfirmed}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-bold"
              >
                Yes, Clear It
              </button>
              <button
                onClick={() => setShowConfirmClear(false)}
                className="flex-1 px-4 py-2 border border-gray-700 bg-gray-800/50 text-gray-200 rounded-lg hover:border-gray-600 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default Settings;