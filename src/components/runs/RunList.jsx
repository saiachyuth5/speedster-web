/**
 * RunList Component
 * Displays a list of runs
 */

import { RunCard } from './RunCard';

export const RunList = ({ runs, onRunClick }) => {
  if (!runs || runs.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600">No runs found</p>
      </div>
    );
  }

  return (
    <div className="grid gap-5">
      {runs.map(run => (
        <RunCard 
          key={run.id} 
          run={run} 
          onClick={() => onRunClick(run)}
        />
      ))}
    </div>
  );
};
