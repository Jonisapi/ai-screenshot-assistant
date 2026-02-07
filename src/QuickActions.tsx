interface QuickActionsProps {
    onActionClick: (prompt: string) => void;
    disabled?: boolean;
  }
  
  function QuickActions({ onActionClick, disabled = false }: QuickActionsProps) {
    const buttonStyle = {
      backgroundColor: '#0B0F19',
      color: '#FFFFFF',
      padding: '20px 16px',
      borderRadius: '12px',
      border: '1px solid #374151',
      cursor: 'pointer',
      fontSize: '14px',
      fontWeight: 'bold'
    };
  
    return (
      <>
        <button onClick={() => onActionClick('Analyze this screenshot')} style={buttonStyle} disabled={disabled}>
          Analyze
        </button>
        <button onClick={() => onActionClick('Summarize in 3 bullets')} style={buttonStyle} disabled={disabled}>
          Summarize
        </button>
        <button onClick={() => onActionClick('Suggest improvements')} style={buttonStyle} disabled={disabled}>
          Improve
        </button>
        <button onClick={() => onActionClick('Explain like I am new')} style={buttonStyle} disabled={disabled}>
          Explain
        </button>
      </>
    );
  }
  
  export default QuickActions;