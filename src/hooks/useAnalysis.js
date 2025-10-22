/**
 * useAnalysis Hook
 * Manages run analysis operations
 */

import { useState, useCallback } from 'react';
import { runsApi } from '../api';

export const useAnalysis = () => {
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Analyze a run
   */
  const analyzeRun = useCallback(async (run) => {
    try {
      setAnalyzing(true);
      setError(null);

      const analysis = await runsApi.analyzeRun(run);
      
      return {
        ...run,
        analyzed: true,
        analysis,
      };
    } catch (err) {
      console.error('Failed to analyze run:', err);
      setError(err);
      throw new Error('Failed to analyze your run. Please try again later.');
    } finally {
      setAnalyzing(false);
    }
  }, []);

  return {
    analyzing,
    error,
    analyzeRun,
  };
};
