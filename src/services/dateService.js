/**
 * Date Service
 * Functions for date manipulation and filtering
 */

/**
 * Filter runs by time period
 */
export const filterRunsByTimePeriod = (runs, timePeriod) => {
  const now = new Date();
  
  switch (timePeriod) {
    case 'week': {
      const weekAgo = new Date(now);
      weekAgo.setDate(now.getDate() - 7);
      return runs.filter(run => new Date(run.date) >= weekAgo);
    }
    case 'month': {
      const monthAgo = new Date(now);
      monthAgo.setMonth(now.getMonth() - 1);
      return runs.filter(run => new Date(run.date) >= monthAgo);
    }
    case 'all-time':
    default:
      return runs;
  }
};

/**
 * Get date X days ago
 */
export const getDaysAgo = (days) => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date;
};

/**
 * Get date X months ago
 */
export const getMonthsAgo = (months) => {
  const date = new Date();
  date.setMonth(date.getMonth() - months);
  return date;
};

/**
 * Check if date is within last week
 */
export const isWithinLastWeek = (date) => {
  const weekAgo = getDaysAgo(7);
  return new Date(date) >= weekAgo;
};

/**
 * Check if date is within last month
 */
export const isWithinLastMonth = (date) => {
  const monthAgo = getMonthsAgo(1);
  return new Date(date) >= monthAgo;
};

/**
 * Check if date is today
 */
export const isToday = (date) => {
  const today = new Date();
  const compareDate = new Date(date);
  return (
    compareDate.getDate() === today.getDate() &&
    compareDate.getMonth() === today.getMonth() &&
    compareDate.getFullYear() === today.getFullYear()
  );
};
