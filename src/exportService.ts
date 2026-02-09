import { HistoryItem } from './historyService';

export const exportAsTxt = (item: HistoryItem): void => {
  const content = `AI Screenshot Analysis
======================

Date: ${new Date(item.timestamp).toLocaleString()}
Type: ${item.type}
Query: ${item.query}

Response:
${item.response}
`;

  const blob = new Blob([content], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${formatFilename(item)}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

export const exportAllAsTxt = (items: HistoryItem[]): void => {
  let content = 'AI Screenshot Analysis History\n';
  content += '==============================\n\n';
  
  items.forEach((item, index) => {
    content += `\n--- Analysis ${index + 1} ---\n`;
    content += `Date: ${new Date(item.timestamp).toLocaleString()}\n`;
    content += `Type: ${item.type}\n`;
    content += `Query: ${item.query}\n\n`;
    content += `Response:\n${item.response}\n`;
    content += '\n' + '='.repeat(50) + '\n';
  });

  const blob = new Blob([content], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  const date = new Date().toISOString().split('T')[0];
  a.download = `AI_History_${date}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

const formatFilename = (item: HistoryItem): string => {
  const date = new Date(item.timestamp);
  const dateStr = date.toISOString().split('T')[0];
  const timeStr = date.toTimeString().split(' ')[0].replace(/:/g, '-');
  const type = item.type.replace(/\s+/g, '_');
  return `${dateStr}_${timeStr}_${type}`;
};