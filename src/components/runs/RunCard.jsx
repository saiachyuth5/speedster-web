/**
 * RunCard Component
 * Displays a single run in a card format
 */

import { ChevronRight, Zap } from 'lucide-react';
import { formatDate, formatTime, formatDuration, formatPace, formatDistance } from '../../utils/formatters';
import { Card } from '../common';

export const RunCard = ({ run, onClick }) => {
  return (
    <Card hover onClick={onClick}>
      <div className="flex justify-between items-start mb-5">
        <div>
          <h3 className="text-xl font-semibold text-gray-800 mb-1">{run.name}</h3>
          <div className="text-gray-500 text-base">{formatDate(run.date)}</div>
          <div className="text-gray-400 text-sm">{formatTime(run.date)}</div>
        </div>
        {run.analyzed && (
          <div className="flex items-center text-teal-600 text-sm bg-teal-50 px-4 py-2 rounded-full">
            <Zap size={16} className="mr-1" />
            <span>Analyzed</span>
          </div>
        )}
      </div>
      
      <div className="grid grid-cols-4 gap-6 mb-5">
        <div>
          <div className="text-xs text-gray-500 mb-1">Distance</div>
          <div className="font-semibold text-gray-800 text-lg">{formatDistance(run.distance)} km</div>
        </div>
        <div>
          <div className="text-xs text-gray-500 mb-1">Duration</div>
          <div className="font-semibold text-gray-800 text-lg">{formatDuration(run.duration)}</div>
        </div>
        <div>
          <div className="text-xs text-gray-500 mb-1">Pace</div>
          <div className="font-semibold text-gray-800 text-lg">{formatPace(run.pace)}</div>
        </div>
        <div>
          <div className="text-xs text-gray-500 mb-1">Avg HR</div>
          <div className="font-semibold text-gray-800 text-lg">{run.avgHR || '--'}</div>
        </div>
      </div>
      
      <div className="flex items-center text-teal-600 text-sm font-medium">
        <span>View {run.analyzed ? 'Analysis' : 'Details'}</span>
        <ChevronRight size={18} className="ml-1" />
      </div>
    </Card>
  );
};
