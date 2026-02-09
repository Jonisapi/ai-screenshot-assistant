import { useState } from 'react';

interface QuickActionsProps {
  onActionClick: (prompt: string) => void;
  disabled: boolean;
}

function QuickActions({ onActionClick, disabled }: QuickActionsProps) {
  const [activeButton, setActiveButton] = useState<string | null>(null);

  const handleClick = (action: string, prompt: string) => {
    setActiveButton(action);
    onActionClick(prompt);
  };

  const getButtonStyle = (action: string) => ({
    backgroundColor: activeButton === action ? '#86efac' : '#0B0F19',
    color: activeButton === action ? '#000000' : '#FFFFFF',
    padding: '20px 16px',
    borderRadius: '12px',
    border: activeButton === action ? '1px solid #86efac' : '1px solid #374151',
    cursor: disabled ? 'not-allowed' : 'pointer',
    fontSize: '14px',
    fontWeight: 'bold',
    transition: 'all 0.2s ease',
    opacity: disabled ? 0.5 : 1,
    width: '100%'
  });

  return (
    <div style={{ 
      display: 'grid', 
      gridTemplateColumns: '1fr 1fr', 
      gap: '12px', 
      marginBottom: '16px',
      width: '100%'
    }}>
      <button 
        onClick={() => handleClick('analyze', 'Analyze this screenshot')} 
        style={getButtonStyle('analyze')}
        disabled={disabled}
        type="button"
      >
        Analyze
      </button>
      <button 
        onClick={() => handleClick('summarize', 'Summarize this screenshot')} 
        style={getButtonStyle('summarize')}
        disabled={disabled}
        type="button"
      >
        Summarize
      </button>
      <button 
        onClick={() => handleClick('improve', 'Suggest improvements')} 
        style={getButtonStyle('improve')}
        disabled={disabled}
        type="button"
      >
        Improve
      </button>
      <button 
        onClick={() => handleClick('explain', 'Explain what this shows')} 
        style={getButtonStyle('explain')}
        disabled={disabled}
        type="button"
      >
        Explain
      </button>
    </div>
  );
}

export default QuickActions;