interface StatusBadgeProps {
    status: 'idle' | 'loading' | 'ready' | 'error';
  }
  
  function StatusBadge({ status }: StatusBadgeProps) {
    const statusConfig = {
      idle: { text: 'Idle', color: 'text-gray-400 border-gray-600' },
      loading: { text: 'Analyzing...', color: 'text-yellow-400 border-yellow-600' },
      ready: { text: 'Ready', color: 'text-green-400 border-green-600' },
      error: { text: 'Error', color: 'text-red-400 border-red-600' }
    };
  
    const config = statusConfig[status];
  
    return (
      <span className={`text-xs px-3 py-1 rounded-full border ${config.color}`}>
        {config.text}
      </span>
    );
  }
  
  export default StatusBadge;