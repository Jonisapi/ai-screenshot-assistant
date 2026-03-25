import { HistoryItem, getHistory, deleteHistoryItem, formatTimestamp } from './historyService';
import { exportAsTxt, exportAsPdf, exportAllAsTxt, exportAllAsPdf } from './exportService';
import { useState, useEffect } from 'react';

interface HistoryListProps {
  onItemClick: (item: HistoryItem) => void;
  refreshTrigger: number;
}

function HistoryList({ onItemClick, refreshTrigger }: HistoryListProps) {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [showExportAllMenu, setShowExportAllMenu] = useState(false);
  const [exportingItemId, setExportingItemId] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    const fetchHistory = async () => {
      const items = await getHistory();
      console.log('📋 Loaded history items:', items.length);
      if (isMounted) {
        setHistory(items);
      }
    };

    fetchHistory();
    return () => {
      isMounted = false;
    };
  }, [refreshTrigger]);

  useEffect(() => {
    // Close menus when clicking outside
    const handleClickOutside = () => {
      setShowExportAllMenu(false);
      setExportingItemId(null);
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  const handleDelete = async (id: string) => {
    const confirmed = window.confirm('Delete this history item?');
    if (confirmed) {
      await deleteHistoryItem(id);
      const items = await getHistory();
      setHistory(items);
    }
  };

  const handleClearAllConfirmed = async () => {
    console.log('🔴 Starting Clear All');
    
    try {
      await chrome.storage.local.set({ history: [] });
      console.log('✅ Storage cleared');
      
      setShowClearConfirm(false);
      setHistory([]);
      
      console.log('✅ Clear All completed');
    } catch (error) {
      console.error('❌ Error clearing:', error);
      alert('Error: ' + error);
    }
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
      {/* Header with Export All and Clear All */}
      <div className="flex items-center justify-between mb-2">
        <div className="text-xs font-medium text-gray-400">
          History ({history.length} {history.length === 1 ? 'item' : 'items'})
        </div>
        <div className="flex gap-3 items-center">
          {/* Export All Dropdown */}
          <div className="relative">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowExportAllMenu(!showExportAllMenu);
              }}
              className="text-xs text-blue-400 hover:text-blue-300 transition-colors cursor-pointer"
              type="button"
            >
              Export All ▼
            </button>
            {showExportAllMenu && (
              <div 
                className="absolute right-0 top-full mt-1 bg-gray-800 border border-gray-700 rounded-lg shadow-xl py-1 z-50"
                style={{ minWidth: '140px' }}
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  onClick={() => {
                    exportAllAsTxt(history);
                    setShowExportAllMenu(false);
                  }}
                  className="w-full text-left px-3 py-2 text-xs text-gray-300 hover:bg-gray-700 transition-colors"
                  type="button"
                >
                  📄 Export as TXT
                </button>
                <button
                  onClick={() => {
                    exportAllAsPdf(history);
                    setShowExportAllMenu(false);
                  }}
                  className="w-full text-left px-3 py-2 text-xs text-gray-300 hover:bg-gray-700 transition-colors"
                  type="button"
                >
                  📕 Export as PDF
                </button>
              </div>
            )}
          </div>
          
          <span className="text-gray-700">|</span>
          
          <button
            onClick={() => {
              console.log('🔴 Clear All button clicked');
              setShowClearConfirm(true);
            }}
            className="text-xs text-red-400 hover:text-red-300 transition-colors cursor-pointer"
            type="button"
          >
            Clear All
          </button>
        </div>
      </div>

      {/* History Items */}
      <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2">
        {history.map((item) => (
          <div
            key={item.id}
            className="border border-gray-800 bg-gray-900/40 rounded-lg p-4 overflow-hidden"
          >
            {/* Timestamp and Type */}
            <div className="text-xs text-gray-500 mb-3 w-full overflow-hidden text-ellipsis whitespace-nowrap">
              {formatTimestamp(item.timestamp)} - {item.type}
            </div>
            
            {/* Response Text - FIXED OVERLAP */}
            <div 
              className="text-xs text-gray-300 mb-4 leading-relaxed w-full"
              style={{
                wordWrap: 'break-word',
                overflowWrap: 'break-word',
                wordBreak: 'break-word',
                whiteSpace: 'normal',
                maxWidth: '100%',
                display: 'block',
                overflow: 'hidden'
              }}
            >
              {truncateText(item.response, 100)}
            </div>
            
            {/* Action Buttons */}
            <div className="flex gap-2 text-xs flex-wrap items-center border-t border-gray-800 pt-3 w-full">
              <button
                onClick={() => onItemClick(item)}
                className="text-blue-400 hover:text-blue-300 transition-colors whitespace-nowrap"
                type="button"
              >
                View
              </button>
              
              <span className="text-gray-700">|</span>
              
              <button
                onClick={async () => {
                  await navigator.clipboard.writeText(item.response);
                }}
                className="text-blue-400 hover:text-blue-300 transition-colors whitespace-nowrap"
                type="button"
              >
                Copy
              </button>
              
              <span className="text-gray-700">|</span>
              
              {/* Individual Export Dropdown */}
              <div className="relative inline-block">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setExportingItemId(exportingItemId === item.id ? null : item.id);
                  }}
                  className="text-blue-400 hover:text-blue-300 transition-colors whitespace-nowrap"
                  type="button"
                >
                  Export ▼
                </button>
                {exportingItemId === item.id && (
                  <div 
                    className="absolute left-0 bottom-full mb-1 bg-gray-800 border border-gray-700 rounded-lg shadow-xl py-1 z-50"
                    style={{ minWidth: '130px' }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      onClick={() => {
                        exportAsTxt(item);
                        setExportingItemId(null);
                      }}
                      className="w-full text-left px-3 py-2 text-xs text-gray-300 hover:bg-gray-700 transition-colors"
                      type="button"
                    >
                      📄 as TXT
                    </button>
                    <button
                      onClick={() => {
                        exportAsPdf(item);
                        setExportingItemId(null);
                      }}
                      className="w-full text-left px-3 py-2 text-xs text-gray-300 hover:bg-gray-700 transition-colors"
                      type="button"
                    >
                      📕 as PDF
                    </button>
                  </div>
                )}
              </div>
              
              <span className="text-gray-700">|</span>
              
              <button
                onClick={() => handleDelete(item.id)}
                className="text-red-400 hover:text-red-300 transition-colors whitespace-nowrap"
                type="button"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Clear All Confirmation Modal */}
      {showClearConfirm && (
        <div 
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 999999,
            padding: '16px'
          }}
          onClick={() => setShowClearConfirm(false)}
        >
          <div 
            style={{
              backgroundColor: '#151A24',
              border: '1px solid rgba(220, 38, 38, 0.5)',
              borderRadius: '12px',
              padding: '24px',
              width: '100%',
              maxWidth: '400px',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
              position: 'relative',
              zIndex: 1000000
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 style={{ fontSize: '18px', fontWeight: 'bold', color: '#f87171', marginBottom: '12px' }}>
              Clear All History?
            </h3>
            <p style={{ color: '#d1d5db', fontSize: '14px', marginBottom: '24px' }}>
              This will permanently delete all {history.length} history items. This cannot be undone.
            </p>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleClearAllConfirmed();
                }}
                style={{
                  flex: 1,
                  padding: '8px 16px',
                  backgroundColor: '#dc2626',
                  color: 'white',
                  borderRadius: '8px',
                  border: 'none',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  fontSize: '14px'
                }}
                type="button"
              >
                Yes, Clear All
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setShowClearConfirm(false);
                }}
                style={{
                  flex: 1,
                  padding: '8px 16px',
                  backgroundColor: 'rgba(31, 41, 55, 0.5)',
                  color: '#e5e7eb',
                  borderRadius: '8px',
                  border: '1px solid #374151',
                  cursor: 'pointer',
                  fontSize: '14px'
                }}
                type="button"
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
