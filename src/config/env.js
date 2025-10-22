/**
 * Environment Configuration
 * Centralized environment variables and configuration
 */

export const ENV = {
  // API Configuration
  API_BASE_URL: process.env.REACT_APP_API_URL || 'https://speedster-backend.onrender.com',
  
  // Environment
  NODE_ENV: process.env.NODE_ENV,
  IS_DEVELOPMENT: process.env.NODE_ENV === 'development',
  IS_PRODUCTION: process.env.NODE_ENV === 'production',
  
  // Strava Configuration
  STRAVA_CLIENT_ID: '180190',
  STRAVA_REDIRECT_URI: window.location.origin,
};

// Log configuration in development
if (ENV.IS_DEVELOPMENT) {
  console.log('🔧 Environment Configuration:', {
    API_BASE_URL: ENV.API_BASE_URL,
    NODE_ENV: ENV.NODE_ENV,
    STRAVA_CLIENT_ID: ENV.STRAVA_CLIENT_ID,
    STRAVA_REDIRECT_URI: ENV.STRAVA_REDIRECT_URI,
  });
}
