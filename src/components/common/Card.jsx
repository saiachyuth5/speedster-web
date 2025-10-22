/**
 * Card Component
 * Reusable card container
 */

export const Card = ({ 
  children, 
  className = '',
  onClick,
  hover = false,
}) => {
  const hoverClass = hover ? 'hover:border-teal-400 hover:shadow-md cursor-pointer' : '';
  
  return (
    <div 
      className={`bg-white rounded-xl p-6 shadow-sm border border-gray-200 transition-all ${hoverClass} ${className}`}
      onClick={onClick}
    >
      {children}
    </div>
  );
};
