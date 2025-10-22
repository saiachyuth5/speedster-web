/**
 * Runs API Service
 * Handles all run-related API calls
 */

import apiClient from './client';
import { supabase } from '../supabaseClient';
import { DEFAULT_RUN_LIMIT } from '../config/constants';

/**
 * Load runs from database
 */
export const loadRunsFromDatabase = async (userId, limit = DEFAULT_RUN_LIMIT) => {
  const { data: dbRuns, error } = await supabase
    .from('runs')
    .select(`
      *,
      run_analyses(id)
    `)
    .eq('user_id', userId)
    .order('date', { ascending: false })
    .limit(limit);

  if (error) {
    throw error;
  }

  return dbRuns || [];
};

/**
 * Sync runs from Strava API
 */
export const syncRunsFromStrava = async () => {
  const response = await apiClient.get('/api/strava/activities');
  return response.data;
};

/**
 * Analyze a specific run
 */
export const analyzeRun = async (runData) => {
  const response = await apiClient.post('/api/runs/analyze', { runData });
  return response.data;
};

/**
 * Map database run to app format
 */
export const mapDatabaseRunToApp = (dbRun) => {
  return {
    id: dbRun.id,
    strava_activity_id: dbRun.strava_activity_id,
    date: new Date(dbRun.date),
    name: dbRun.name,
    distance: dbRun.distance,
    duration: dbRun.duration,
    pace: parseFloat(dbRun.pace),
    avgHR: dbRun.avg_heart_rate,
    cadence: dbRun.cadence,
    elevation: dbRun.elevation_gain,
    analyzed: dbRun.run_analyses && dbRun.run_analyses.length > 0,
  };
};

/**
 * Map Strava activity to app format
 */
export const mapStravaActivityToApp = (activity) => {
  return {
    id: activity.id,
    strava_activity_id: activity.strava_activity_id,
    date: new Date(activity.date),
    name: activity.name,
    distance: activity.distance,
    duration: activity.duration,
    pace: activity.pace,
    avgHR: activity.avgHR,
    cadence: activity.cadence,
    elevation: activity.elevation,
    analyzed: activity.analyzed || false,
  };
};
