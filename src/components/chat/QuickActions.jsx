/**
 * QuickActions Component
 * Quick action buttons for common chat questions
 */

export const QuickActions = ({ onActionClick }) => {
  const actions = [
    { emoji: '💨', text: 'Improve pace', message: 'How can I improve my pace?' },
    { emoji: '❤️', text: 'Heart rate zones', message: 'Is my heart rate in the right zone?' },
    { emoji: '🏃', text: 'Form analysis', message: 'How was my running form?' },
    { emoji: '📈', text: 'Training tips', message: 'What should I focus on for my next run?' },
  ];

  return (
    <div className="mt-4 flex flex-wrap gap-2">
      {actions.map((action, idx) => (
        <button
          key={idx}
          onClick={() => onActionClick(action.message)}
          className="text-sm bg-white text-teal-600 px-4 py-2 rounded-lg border border-teal-200 hover:bg-teal-50 transition-colors"
        >
          {action.emoji} {action.text}
        </button>
      ))}
    </div>
  );
};
