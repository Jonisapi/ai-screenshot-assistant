import { useState, useEffect } from 'react';
import { HistoryItem, getHistory, deleteHistoryItem, clearAllHistory, formatTimestamp } from './historyService';

interface HistoryListProps {
  onItemClick: (item: HistoryItem) => void;
  refreshTrigger: number;
}

function HistoryList({ onItemClick, refreshTrigger }: HistoryListProps) {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  useEffect(() => {
    loadHistory();
  }, [refreshTrigger]);

  const loadHistory = async () => {
    const items = await getHistory();
    setHistory(items);
  };

  const handleDelete = async (id: string) => {
    const confirmed = window.confirm('Delete this history item?');
    if (confirmed) {
      await deleteHistoryItem(id);
      loadHistory();
    }
  };

  const handleClearAll = async () => {
    await clearAllHistory();
    setShowClearConfirm(false);
    loadHistory();
  };

  const truncateText = (text: string, maxLength: number) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  if (history.length === 0) {
    return (
      <div className="border-t border-gray-800 pt-3 mt-3">
        <div className="text-xs text-gray-500 text-center py-4">
          No history yet. Your analyses will appear here.
        </div>
      </div>
    );
  }

  return (
    <div className="border-t border-gray-800 pt-3 mt-3">
      <div className="flex items-center justify-between mb-2">
        <div className="text-xs font-medium text-gray-400">
          History ({history.length} {history.length === 1 ? 'item' : 'items'})
        </div>
        <button
          onClick={() => setShowClearConfirm(true)}
          className="text-xs text-red-400 hover:text-red-300 transition-colors"
        >
          Clear All
        </button>
      </div>

      <div className="space-y-2 max-h-[300px] overflow-y-auto">
        {history.map((item) => (
          <div
          {history.map((item) => (
            <div
              key={item.id}
              className="border border-gray-800 bg-gray-900/40 rounded-lg p-3 mb-2"
            >
              <div className="text-xs text-gray-500 mb-2">
                {formatTimestamp(item.timestamp)} - {item.type}
              </div>
              <div className="text-xs text-gray-300 mb-3 leading-relaxed">
                {truncateText(item.response, 100)}
              </div>
              <div className="flex gap-3 text-xs flex-wrap">
                <button
                  onClick={() => onItemClick(item)}
                  className="text-blue-400 hover:text-blue-300 transition-colors"
                >
                  View
                </button>
                <span className="text-gray-700">|</span>
                <button
                  onClick={async () => {
                    await navigator.clipboard.writeText(item.response);
                  }}
                  className="text-blue-400 hover:text-blue-300 transition-colors"
                >
                  Copy
                </button>
                <span className="text-gray-700">|</span>
                <button className="text-gray-500 cursor-not-allowed" disabled>
                  Export (Coming Soon)
                </button>
                <span className="text-gray-700">|</span>
                <button
                  onClick={() => handleDelete(item.id)}
                  className="text-red-400 hover:text-red-300 transition-colors"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
          >
            <div className="text-xs text-gray-500 mb-1">
              {formatTimestamp(item.timestamp)} - {item.type}
            </div>
            <div className="text-xs text-gray-300 mb-2 leading-relaxed">
              {truncateText(item.response, 150)}
            </div>
            <div className="flex gap-2 text-xs">
              <button
                onClick={() => onItemClick(item)}
                className="text-blue-400 hover:text-blue-300 transition-colors"
              >
                View
              </button>
              <span className="text-gray-700">|</span>
              <button
                onClick={async () => {
                  await navigator.clipboard.writeText(item.response);
                }}
                className="text-blue-400 hover:text-blue-300 transition-colors"
              >
                Copy
              </button>
              <span className="text-gray-700">|</span>
              <button className="text-blue-400 hover:text-blue-300 transition-colors">
                Export
              </button>
              <span className="text-gray-700">|</span>
              <button
                onClick={() => handleDelete(item.id)}
                className="text-red-400 hover:text-red-300 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {showClearConfirm && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-[60] p-4">
          <div className="bg-[#151A24] border border-red-600/50 rounded-xl shadow-2xl p-6 w-full max-w-sm">
            <h3 className="text-lg font-bold text-red-400 mb-3">Clear All History?</h3>
            <p className="text-gray-300 text-sm mb-6">
              This will permanently delete all {history.length} history items. This cannot be undone.
            </p>
            <div className="flex gap-2">
              <button
                onClick={handleClearAll}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-bold"
              >
                Yes, Clear All
              </button>
              <button
                onClick={() => setShowClearConfirm(false)}
                className="flex-1 px-4 py-2 border border-gray-700 bg-gray-800/50 text-gray-200 rounded-lg hover:border-gray-600 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default HistoryList;