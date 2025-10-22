/**
 * Formatters Utility
 * Functions for formatting dates, times, pace, distance, etc.
 */

/**
 * Format duration from seconds to MM:SS
 */
export const formatDuration = (seconds) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
};

/**
 * Format pace to MM:SS /km
 */
export const formatPace = (pace) => {
  if (!pace || pace <= 0) return '--';
  const mins = Math.floor(pace);
  const secs = Math.floor((pace - mins) * 60);
  return `${mins}:${String(secs).padStart(2, '0')} /km`;
};

/**
 * Format date to readable string
 */
export const formatDate = (date) => {
  if (!date) return '';
  const dateObj = date instanceof Date ? date : new Date(date);
  return dateObj.toLocaleDateString('en-US', { 
    month: 'short', 
    day: 'numeric', 
    year: 'numeric' 
  });
};

/**
 * Format time to readable string
 */
export const formatTime = (date) => {
  if (!date) return '';
  const dateObj = date instanceof Date ? date : new Date(date);
  return dateObj.toLocaleTimeString('en-US', { 
    hour: '2-digit', 
    minute: '2-digit' 
  });
};

/**
 * Format distance from meters to kilometers
 */
export const formatDistance = (meters) => {
  if (!meters) return '0.0';
  return (meters / 1000).toFixed(1);
};

/**
 * Format elevation gain
 */
export const formatElevation = (meters) => {
  if (!meters) return '0';
  return Math.round(meters);
};

/**
 * Format heart rate
 */
export const formatHeartRate = (bpm) => {
  if (!bpm) return '--';
  return Math.round(bpm);
};

/**
 * Format cadence
 */
export const formatCadence = (spm) => {
  if (!spm) return '--';
  return Math.round(spm);
};

/**
 * Get date range label based on time period
 */
export const getDateRangeLabel = (timePeriod, runs) => {
  const now = new Date();
  
  switch (timePeriod) {
    case 'week': {
      const weekAgo = new Date(now);
      weekAgo.setDate(now.getDate() - 7);
      return `${formatDate(weekAgo)} - ${formatDate(now)}`;
    }
    case 'month': {
      const monthAgo = new Date(now);
      monthAgo.setMonth(now.getMonth() - 1);
      return `${formatDate(monthAgo)} - ${formatDate(now)}`;
    }
    case 'all-time':
    default:
      return 'All Time';
  }
};
