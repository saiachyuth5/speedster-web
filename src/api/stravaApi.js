/**
 * Strava API Service
 * Handles all Strava-related API calls
 */

import apiClient from './client';
import axios from 'axios';
import { supabase } from '../supabaseClient';

/**
 * Connect Strava account with authorization code
 */
export const connectStrava = async (code) => {
  const response = await apiClient.post('/api/strava/connect', { code });
  return response.data;
};

/**
 * Fetch activities from Strava
 */
export const fetchActivities = async () => {
  const response = await apiClient.get('/api/strava/activities');
  return response.data;
};

/**
 * Check if user has Strava connected
 */
export const checkStravaConnection = async (userId) => {
  const { data: profile, error } = await supabase
    .from('user_profiles')
    .select('strava_access_token, strava_token_expires_at')
    .eq('id', userId)
    .single();

  if (error || !profile?.strava_access_token) {
    return { connected: false };
  }

  // Check if token is expired
  const expiresAt = new Date(profile.strava_token_expires_at);
  const now = new Date();

  return {
    connected: true,
    tokenExpired: expiresAt <= now,
  };
};

/**
 * Refresh Strava access token
 */
export const refreshStravaToken = async (userId) => {
  const { data: profile } = await supabase
    .from('user_profiles')
    .select('strava_refresh_token')
    .eq('id', userId)
    .single();

  if (!profile?.strava_refresh_token) {
    throw new Error('No refresh token found');
  }

  console.log('🔄 Refreshing Strava token...');

  // Exchange refresh token for new access token
  const response = await axios.post('https://www.strava.com/oauth/token', {
    client_id: process.env.STRAVA_CLIENT_ID,
    client_secret: process.env.STRAVA_CLIENT_SECRET || 'your_secret_here',
    grant_type: 'refresh_token',
    refresh_token: profile.strava_refresh_token,
  });

  const { access_token, refresh_token, expires_at } = response.data;

  // Update database with new tokens
  await supabase
    .from('user_profiles')
    .update({
      strava_access_token: access_token,
      strava_refresh_token: refresh_token,
      strava_token_expires_at: new Date(expires_at * 1000).toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq('id', userId);

  console.log('✅ Strava token refreshed successfully');
  return access_token;
};

/**
 * Get Strava authorization URL
 */
export const getStravaAuthUrl = (clientId, redirectUri, scope = 'read,activity:read_all') => {
  return `https://www.strava.com/oauth/authorize?client_id=${clientId}&redirect_uri=${redirectUri}&response_type=code&scope=${scope}`;
};
