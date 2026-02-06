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
    <div className="flex-1 flex flex-col bg-gray-50 dark:bg-gray-800 rounded-lg p-4 overflow-hidden">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">
          Response:
        </h3>
        {response && (
          <button
            onClick={handleCopy}
            className="text-xs px-3 py-1 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 rounded transition-colors"
          >
            {copied ? '✓ Copied!' : '📋 Copy'}
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Analyzing...</p>
            </div>
          </div>
        ) : response ? (
          <div className="text-sm text-gray-800 dark:text-gray-200 whitespace-pre-wrap">
            {response}
          </div>
        ) : (
          <div className="flex items-center justify-center h-full">
            <p className="text-sm text-gray-500 dark:text-gray-400 text-center">
              Click a quick action or type a custom question to get started
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default ResponseDisplay;