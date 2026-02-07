interface QuickChipsProps {
    onChipClick: (prompt: string) => void;
    disabled?: boolean;
  }
  
  function QuickChips({ onChipClick, disabled = false }: QuickChipsProps) {
    const chips = [
      { label: 'Summarize', prompt: 'Summarize the screen in 3 bullets' },
      { label: 'Key actions', prompt: 'What are the key actions I should take?' },
      { label: 'Explain', prompt: 'Explain what I see like I\'m new to this' },
    ];
  
    return (
      <div className="flex gap-2 flex-wrap">
        {chips.map((chip) => (
          <button
            key={chip.label}
            onClick={() => onChipClick(chip.prompt)}
            disabled={disabled}
            className="px-3 py-1.5 text-xs border border-gray-700 bg-gray-800/50 text-gray-400 rounded-full hover:text-gray-200 hover:border-green-400/35 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {chip.label}
          </button>
        ))}
      </div>
    );
  }
  
  export default QuickChips;