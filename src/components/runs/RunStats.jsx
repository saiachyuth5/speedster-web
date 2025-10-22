/**
 * RunStats Component
 * Displays summary statistics for runs
 */

import { TIME_PERIOD_LABELS } from '../../config/constants';
import { 
  calculateTotalDistance, 
  calculateAveragePace 
} from '../../utils/calculations';
import { formatPace, getDateRangeLabel } from '../../utils/formatters';

export const RunStats = ({ runs, timePeriod, onTimePeriodChange }) => {
  const totalDistance = calculateTotalDistance(runs);
  const avgPace = calculateAveragePace(runs);
  const runCount = runs.length;

  return (
    <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 border border-white/20">
      <div className="flex justify-between items-center mb-6">
        <span className="text-lg text-teal-100 font-medium">
          {TIME_PERIOD_LABELS[timePeriod]}
        </span>
        <div className="flex items-center gap-3">
          <span className="text-sm text-teal-200">
            {getDateRangeLabel(timePeriod, runs)}
          </span>
          <select
            value={timePeriod}
            onChange={(e) => onTimePeriodChange(e.target.value)}
            className="bg-white/20 text-white text-sm px-4 py-2 rounded-lg border border-white/30 focus:outline-none focus:ring-2 focus:ring-white/50 cursor-pointer hover:bg-white/30 transition-colors"
          >
            <option value="week" className="bg-teal-700 text-white">Week</option>
            <option value="month" className="bg-teal-700 text-white">Month</option>
            <option value="all-time" className="bg-teal-700 text-white">All Time</option>
          </select>
        </div>
      </div>
      
      <div className="grid grid-cols-3 gap-8">
        <div>
          <div className="text-5xl font-bold mb-1">{totalDistance.toFixed(1)}</div>
          <div className="text-teal-200 text-base">km</div>
        </div>
        <div>
          <div className="text-5xl font-bold mb-1">{runCount}</div>
          <div className="text-teal-200 text-base">runs</div>
        </div>
        <div>
          <div className="text-5xl font-bold mb-1">{avgPace > 0 ? formatPace(avgPace) : '--'}</div>
          <div className="text-teal-200 text-base">avg pace</div>
        </div>
      </div>
      
      <div className="mt-6 pt-4 border-t border-white/10 text-center">
        <span className="text-xs text-teal-200">
          Powered by{' '}
          <a 
            href="https://www.strava.com" 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-white hover:text-teal-50 font-medium underline decoration-white/40 hover:decoration-white/70 transition-colors"
          >
            Strava
          </a>
        </span>
      </div>
    </div>
  );
};
