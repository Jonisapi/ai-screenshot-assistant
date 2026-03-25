export interface HistoryItem {
  id: string;
  timestamp: number;
  type: string;
  query: string;
  response: string;
}

export const saveToHistory = async (type: string, query: string, response: string): Promise<void> => {
  const historyItem: HistoryItem = {
    id: `history_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    timestamp: Date.now(),
    type,
    query,
    response
  };

  const result = await chrome.storage.local.get(['history']);
  const history: HistoryItem[] = Array.isArray(result.history) ? result.history : [];
  history.unshift(historyItem);
  
  await chrome.storage.local.set({ history });
};

export const getHistory = async (): Promise<HistoryItem[]> => {
  const result = await chrome.storage.local.get(['history']);
  return Array.isArray(result.history) ? result.history : [];
};

export const deleteHistoryItem = async (id: string): Promise<void> => {
  const result = await chrome.storage.local.get(['history']);
  const history: HistoryItem[] = Array.isArray(result.history) ? result.history : [];
  const filtered = history.filter(item => item.id !== id);
  await chrome.storage.local.set({ history: filtered });
};

export const clearAllHistory = async (): Promise<void> => {
  await chrome.storage.local.set({ history: [] });
};

export const formatTimestamp = (timestamp: number): string => {
  const date = new Date(timestamp);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  
  const itemDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  
  let dateStr;
  if (itemDate.getTime() === today.getTime()) {
    dateStr = 'Today';
  } else if (itemDate.getTime() === yesterday.getTime()) {
    dateStr = 'Yesterday';
  } else {
    dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }
  
  const timeStr = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  
  return `${dateStr}, ${timeStr}`;
};