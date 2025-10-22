/**
 * useRuns Hook
 * Manages runs state and operations
 */

import { useState, useCallback } from 'react';
import { runsApi } from '../api';
import { useAuth } from '../contexts/AuthContext';

export const useRuns = () => {
  const { user } = useAuth();
  const [runs, setRuns] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Load runs from database
   */
  const loadFromDatabase = useCallback(async () => {
    if (!user) return;

    try {
      setLoading(true);
      setError(null);
      
      console.log('📊 Loading runs from database...');
      const dbRuns = await runsApi.loadRunsFromDatabase(user.id);

      if (dbRuns && dbRuns.length > 0) {
        console.log(`✅ Loaded ${dbRuns.length} runs from database`);
        const mappedRuns = dbRuns.map(runsApi.mapDatabaseRunToApp);
        setRuns(mappedRuns);
        return mappedRuns;
      } else {
        console.log('📥 No runs in database');
        setRuns([]);
        return [];
      }
    } catch (err) {
      console.error('Failed to load runs from database:', err);
      setError(err);
      return [];
    } finally {
      setLoading(false);
    }
  }, [user]);

  /**
   * Sync runs from Strava
   */
  const syncFromStrava = useCallback(async () => {
    if (!user) return;

    try {
      setLoading(true);
      setError(null);
      
      console.log('🔄 Syncing runs from Strava API...');
      const activities = await runsApi.syncRunsFromStrava();

      if (activities && activities.length > 0) {
        console.log(`✅ Synced ${activities.length} runs from Strava`);
        const mappedRuns = activities.map(runsApi.mapStravaActivityToApp);
        setRuns(mappedRuns);
        return mappedRuns;
      } else {
        setRuns([]);
        return [];
      }
    } catch (err) {
      console.error('Failed to sync runs from Strava:', err);
      setError(err);
      
      if (err.response?.status !== 400) {
        throw new Error('Failed to load your activities. Please try again later.');
      }
      return [];
    } finally {
      setLoading(false);
    }
  }, [user]);

  /**
   * Load runs (try database first, fallback to Strava)
   */
  const loadRuns = useCallback(async () => {
    const dbRuns = await loadFromDatabase();
    
    if (dbRuns.length === 0) {
      console.log('📥 No runs in database, syncing from Strava...');
      await syncFromStrava();
    }
  }, [loadFromDatabase, syncFromStrava]);

  /**
   * Update a specific run
   */
  const updateRun = useCallback((runId, updates) => {
    setRuns(prevRuns => 
      prevRuns.map(run => 
        run.id === runId ? { ...run, ...updates } : run
      )
    );
  }, []);

  /**
   * Clear all runs
   */
  const clearRuns = useCallback(() => {
    setRuns([]);
  }, []);

  return {
    runs,
    loading,
    error,
    loadRuns,
    loadFromDatabase,
    syncFromStrava,
    updateRun,
    clearRuns,
  };
};
