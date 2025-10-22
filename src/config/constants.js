/**
 * Application Constants
 * Shared constants used throughout the application
 */

export const TIME_PERIODS = {
  WEEK: 'week',
  MONTH: 'month',
  ALL_TIME: 'all-time',
};

export const TIME_PERIOD_LABELS = {
  [TIME_PERIODS.WEEK]: 'This Week',
  [TIME_PERIODS.MONTH]: 'This Month',
  [TIME_PERIODS.ALL_TIME]: 'All Time',
};

export const VIEWS = {
  HOME: 'home',
  DETAIL: 'detail',
  SETTINGS: 'settings',
};

export const CHAT_ROLES = {
  USER: 'user',
  ASSISTANT: 'assistant',
};

export const STRAVA_AUTH_SCOPE = 'read,activity:read_all';

export const DEFAULT_RUN_LIMIT = 30;
