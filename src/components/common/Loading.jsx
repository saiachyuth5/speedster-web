/**
 * Loading Component
 * Reusable loading spinner
 */

import { Loader } from 'lucide-react';

export const Loading = ({ 
  size = 40, 
  text = 'Loading...', 
  className = '' 
}) => {
  return (
    <div className={`flex flex-col items-center justify-center ${className}`}>
      <Loader className="animate-spin text-teal-600 mb-4" size={size} />
      {text && <p className="text-gray-600">{text}</p>}
    </div>
  );
};
