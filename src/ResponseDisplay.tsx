import { useState } from 'react';

interface ResponseDisplayProps {
  response: string | null;
  loading: boolean;
}

function ResponseDisplay({ response, loading }: ResponseDisplayProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!response) return;
    
    try {
      await navigator.clipboard.writeText(response);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  const handleClear = () => {
    window.location.reload();
  };

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-gray-400 py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-400 mb-3"></div>
        <div className="text-sm">Analyzing...</div>
      </div>
    );
  }

  if (!response) {
    return (
      <div className="flex-1 flex items-center justify-center text-gray-500 text-sm py-8">
        Capture a screen or ask a question, then analyze with AI.
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col">
      <div className="flex-1 border border-gray-700 rounded-lg p-3 bg-[#0B0F19]/60 overflow-auto mb-3">
        <div className="text-sm text-gray-200 whitespace-pre-wrap leading-relaxed">
          {response}
        </div>
      </div>
      
      <div className="flex gap-2">
        <button
          onClick={handleCopy}
          style={{
            flex: 1,
            padding: '8px 12px',
            borderRadius: '8px',
            border: copied ? '1px solid #10b981' : '1px solid #374151',
            backgroundColor: copied ? 'rgba(16, 185, 129, 0.2)' : 'rgba(31, 41, 55, 0.5)',
            color: copied ? '#34d399' : '#e5e7eb',
            transition: 'all 0.2s',
            fontSize: '0.875rem',
            fontWeight: '500',
            cursor: 'pointer'
          }}
        >
          {copied ? '✓ Copied!' : 'Copy'}
        </button>
        <button
          onClick={handleClear}
          className="px-3 py-2 rounded-lg border border-gray-700 bg-gray-800/50 text-gray-200 hover:border-red-400/60 transition-colors text-sm"
        >
          Clear
        </button>
      </div>
    </div>
  );
}

export default ResponseDisplay;