import { HistoryItem } from './historyService';
import jsPDF from 'jspdf';

export const exportAsTxt = (item: HistoryItem): void => {
  try {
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
    console.log('✅ Single TXT export successful');
  } catch (error) {
    console.error('❌ TXT Export failed:', error);
  }
};

export const exportAsPdf = (item: HistoryItem): void => {
  try {
    console.log('📄 Starting PDF export for single item');
    
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 20;
    const maxWidth = pageWidth - (margin * 2);
    let yPosition = 20;

    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text('AI Screenshot Analysis', margin, yPosition);
    yPosition += 10;

    doc.setLineWidth(0.5);
    doc.line(margin, yPosition, pageWidth - margin, yPosition);
    yPosition += 10;

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`Date: ${new Date(item.timestamp).toLocaleString()}`, margin, yPosition);
    yPosition += 7;

    doc.text(`Type: ${item.type}`, margin, yPosition);
    yPosition += 7;

    if (item.query) {
      doc.text(`Query: ${item.query}`, margin, yPosition);
      yPosition += 10;
    }

    doc.setFont('helvetica', 'bold');
    doc.text('Response:', margin, yPosition);
    yPosition += 7;

    doc.setFont('helvetica', 'normal');
    const responseLines = doc.splitTextToSize(item.response, maxWidth);
    
    for (const line of responseLines) {
      if (yPosition > 280) {
        doc.addPage();
        yPosition = 20;
      }
      doc.text(line, margin, yPosition);
      yPosition += 7;
    }

    doc.save(`${formatFilename(item)}.pdf`);
    console.log('✅ PDF export successful');
  } catch (error) {
    console.error('❌ PDF export failed:', error);
    alert('PDF export failed. Error: ' + error);
  }
};

export const exportAllAsTxt = (items: HistoryItem[]): void => {
  try {
    console.log('🔄 Starting Export All TXT with', items.length, 'items');
    
    if (!items || items.length === 0) {
      console.warn('⚠️ No items to export');
      alert('No history items to export');
      return;
    }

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
    
    console.log('✅ Export All TXT successful');
  } catch (error) {
    console.error('❌ Export All TXT failed:', error);
    alert('Export failed. Check console for details.');
  }
};

export const exportAllAsPdf = (items: HistoryItem[]): void => {
  try {
    console.log('📄 Starting Export All PDF with', items.length, 'items');
    
    if (!items || items.length === 0) {
      console.warn('⚠️ No items to export');
      alert('No history items to export');
      return;
    }

    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 20;
    const maxWidth = pageWidth - (margin * 2);
    let yPosition = 20;

    doc.setFontSize(20);
    doc.setFont('helvetica', 'bold');
    doc.text('AI Screenshot Analysis History', margin, yPosition);
    yPosition += 8;

    doc.setLineWidth(0.5);
    doc.line(margin, yPosition, pageWidth - margin, yPosition);
    yPosition += 12;

    items.forEach((item, index) => {
      if (yPosition > 250) {
        doc.addPage();
        yPosition = 20;
      }

      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text(`Analysis ${index + 1}`, margin, yPosition);
      yPosition += 8;

      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.text(`Date: ${new Date(item.timestamp).toLocaleString()}`, margin, yPosition);
      yPosition += 6;
      doc.text(`Type: ${item.type}`, margin, yPosition);
      yPosition += 6;
      
      if (item.query) {
        doc.text(`Query: ${item.query}`, margin, yPosition);
        yPosition += 8;
      }

      doc.setFont('helvetica', 'bold');
      doc.text('Response:', margin, yPosition);
      yPosition += 6;

      doc.setFont('helvetica', 'normal');
      const responseLines = doc.splitTextToSize(item.response, maxWidth);
      
      for (const line of responseLines) {
        if (yPosition > 280) {
          doc.addPage();
          yPosition = 20;
        }
        doc.text(line, margin, yPosition);
        yPosition += 5;
      }

      yPosition += 8;
      if (yPosition < 280) {
        doc.setLineWidth(0.3);
        doc.line(margin, yPosition, pageWidth - margin, yPosition);
        yPosition += 10;
      }
    });

    const date = new Date().toISOString().split('T')[0];
    doc.save(`AI_History_${date}.pdf`);
    console.log('✅ Export All PDF successful');
  } catch (error) {
    console.error('❌ Export All PDF failed:', error);
    alert('PDF export failed. Error: ' + error);
  }
};

const formatFilename = (item: HistoryItem): string => {
  const date = new Date(item.timestamp);
  const dateStr = date.toISOString().split('T')[0];
  const timeStr = date.toTimeString().split(' ')[0].replace(/:/g, '-');
  const type = item.type.replace(/\s+/g, '_');
  return `${dateStr}_${timeStr}_${type}`;
};