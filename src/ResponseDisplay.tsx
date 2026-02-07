import { useState } from 'react';

interface ResponseDisplayProps {
  response: string | null;
  loading: boolean;
}

function ResponseDisplay({ response, loading }: ResponseDisplayProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (response) {
      await navigator.clipboard.writeText(response);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="flex-1 flex flex-col">
      <div className="flex-1 border border-gray-800 rounded-xl p-3 bg-[#0B0F19]/60 overflow-auto min-h-[120px]">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-2"></div>
              <p className="text-xs text-gray-400">Analyzing...</p>
            </div>
          </div>) : response ? (
          <div className="text-xs text-gray-200 whitespace-pre-wrap leading-relaxed">
            {response}
          </div>
        ) : (
          <div className="flex items-center justify-center h-full">
            <p className="text-xs text-gray-500 text-center leading-relaxed">
              Capture a screen or ask a question, then analyze with AI.
            </p>
          </div>
        )}
      </div>

      {response && (
        <div className="flex gap-2 mt-2">
          <button
            onClick={handleCopy}
            className="px-3 py-2 border border-gray-800 bg-transparent text-gray-200 rounded-lg text-xs hover:border-blue-400/45 transition-colors"
          >
            {copied ? '✓ Copied!' : '📋 Copy'}
          </button>
          <button
            onClick={() => window.location.reload()}
            className="px-3 py-2 border border-gray-800 bg-transparent text-gray-200 rounded-lg text-xs hover:border-blue-400/45 transition-colors"
          >
            Clear
          </button>
        </div>
      )}
    </div>
  );
}

export default ResponseDisplay;