/**
 * Header Component
 * Main header with navigation
 */

import { Settings } from 'lucide-react';

export const Header = ({ title = 'Speedster', onSettingsClick, showSettings = true }) => {
  return (
    <div className="bg-gradient-to-r from-teal-700 to-emerald-700 text-white px-6 py-8 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center">
          <h1 className="text-4xl font-bold">{title}</h1>
          {showSettings && (
            <button 
              onClick={onSettingsClick}
              className="p-2 hover:bg-white/10 rounded-lg transition-colors"
            >
              <Settings size={24} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
