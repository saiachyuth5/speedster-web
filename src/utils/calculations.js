/**
 * Calculations Service
 * Functions for calculating run statistics
 */

/**
 * Calculate total distance from runs (in km)
 */
export const calculateTotalDistance = (runs) => {
  if (!runs || runs.length === 0) return 0;
  return runs.reduce((sum, run) => sum + (run.distance || 0), 0) / 1000;
};

/**
 * Calculate average pace from runs
 */
export const calculateAveragePace = (runs) => {
  if (!runs || runs.length === 0) return 0;
  const validRuns = runs.filter(run => run.pace && run.pace > 0);
  if (validRuns.length === 0) return 0;
  return validRuns.reduce((sum, run) => sum + run.pace, 0) / validRuns.length;
};

/**
 * Calculate total duration from runs (in seconds)
 */
export const calculateTotalDuration = (runs) => {
  if (!runs || runs.length === 0) return 0;
  return runs.reduce((sum, run) => sum + (run.duration || 0), 0);
};

/**
 * Calculate average heart rate from runs
 */
export const calculateAverageHeartRate = (runs) => {
  if (!runs || runs.length === 0) return 0;
  const validRuns = runs.filter(run => run.avgHR && run.avgHR > 0);
  if (validRuns.length === 0) return 0;
  return validRuns.reduce((sum, run) => sum + run.avgHR, 0) / validRuns.length;
};

/**
 * Calculate total elevation gain from runs (in meters)
 */
export const calculateTotalElevation = (runs) => {
  if (!runs || runs.length === 0) return 0;
  return runs.reduce((sum, run) => sum + (run.elevation || 0), 0);
};

/**
 * Get fastest run from array of runs
 */
export const getFastestRun = (runs) => {
  if (!runs || runs.length === 0) return null;
  const validRuns = runs.filter(run => run.pace && run.pace > 0);
  if (validRuns.length === 0) return null;
  return validRuns.reduce((fastest, run) => 
    (run.pace < fastest.pace) ? run : fastest
  );
};

/**
 * Get longest run from array of runs
 */
export const getLongestRun = (runs) => {
  if (!runs || runs.length === 0) return null;
  return runs.reduce((longest, run) => 
    (run.distance > longest.distance) ? run : longest
  );
};
