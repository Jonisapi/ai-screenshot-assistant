interface QuickActionsProps {
    onActionClick: (prompt: string) => void;
    disabled?: boolean;
  }
  
  function QuickActions({ onActionClick, disabled = false }: QuickActionsProps) {
    const actions = [
      { 
        label: 'Explain this', 
        prompt: 'Please explain what is shown in this screenshot in detail',
        icon: '💡',
        gradient: 'from-blue-100 to-purple-100',
        hoverGradient: 'hover:from-blue-200 hover:to-purple-200'
      },
      { 
        label: 'Fix this', 
        prompt: 'Help me fix the issue shown in this screenshot',
        icon: '🔧',
        gradient: 'from-green-100 to-teal-100',
        hoverGradient: 'hover:from-green-200 hover:to-teal-200'
      },
      { 
        label: 'Summarize', 
        prompt: 'Summarize the content in this screenshot',
        icon: '📋',
        gradient: 'from-purple-100 to-pink-100',
        hoverGradient: 'hover:from-purple-200 hover:to-pink-200'
      },
      { 
        label: 'Improve', 
        prompt: 'Suggest improvements for what is shown in this screenshot',
        icon: '✨',
        gradient: 'from-orange-100 to-yellow-100',
        hoverGradient: 'hover:from-orange-200 hover:to-yellow-200'
      },
    ];
  
    return (
      <div className="grid grid-cols-2 gap-3 mb-4">
        {actions.map((action) => (
          <button
            key={action.label}
            onClick={() => onActionClick(action.prompt)}
            disabled={disabled}
            className={`px-4 py-3 rounded-xl font-medium text-gray-800 bg-gradient-to-r ${action.gradient} ${action.hoverGradient} shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 ease-in-out hover:-translate-y-0.5 flex items-center justify-start gap-3 text-left`}
          >
            <span className="text-xl">{action.icon}</span>
            <span className="text-sm">{action.label}</span>
          </button>
        ))}
      </div>
    );
  }
  
  export default QuickActions;