export interface HistoryItem {
  id: string;
  timestamp: number;
  type: string;
  query: string;
  response: string;
}

const HISTORY_KEY = 'ai_assistant_history';

const getHistoryFromStorage = (): HistoryItem[] => {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const setHistoryToStorage = (history: HistoryItem[]): void => {
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
};

export const saveToHistory = async (type: string, query: string, response: string): Promise<void> => {
  const historyItem: HistoryItem = {
    id: `history_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    timestamp: Date.now(),
    type,
    query,
    response
  };

  const history = getHistoryFromStorage();
  history.unshift(historyItem);
  setHistoryToStorage(history);
};

export const getHistory = async (): Promise<HistoryItem[]> => {
  return getHistoryFromStorage();
};

export const deleteHistoryItem = async (id: string): Promise<void> => {
  const history = getHistoryFromStorage();
  const filtered = history.filter(item => item.id !== id);
  setHistoryToStorage(filtered);
};

export const clearAllHistory = async (): Promise<void> => {
  setHistoryToStorage([]);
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
