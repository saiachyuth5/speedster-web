/**
 * useStrava Hook
 * Manages Strava connection state and operations
 */

import { useState, useCallback, useEffect } from 'react';
import { stravaApi } from '../api';
import { useAuth } from '../contexts/AuthContext';
import { ENV } from '../config/env';
import { STRAVA_AUTH_SCOPE } from '../config/constants';

export const useStrava = () => {
  const { user } = useAuth();
  const [connected, setConnected] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Check Strava connection status
   */
  const checkConnection = useCallback(async () => {
    if (!user) {
      console.log('⚠️ No user found during Strava connection check');
      setConnected(false);
      return false;
    }

    try {
      console.log('🔍 Checking Strava connection for user:', user.id);
      const { connected: isConnected, tokenExpired } = await stravaApi.checkStravaConnection(user.id);

      if (!isConnected) {
        setConnected(false);
        return false;
      }

      if (tokenExpired) {
        console.log('⚠️ Strava token expired, refreshing...');
        try {
          await stravaApi.refreshStravaToken(user.id);
          setConnected(true);
          return true;
        } catch (refreshError) {
          console.error('❌ Token refresh failed:', refreshError);
          setConnected(false);
          return false;
        }
      } else {
        setConnected(true);
        return true;
      }
    } catch (err) {
      console.error('Failed to check Strava connection:', err);
      setError(err);
      setConnected(false);
      return false;
    }
  }, [user]);

  /**
   * Connect to Strava (redirect to OAuth)
   */
  const connect = useCallback(() => {
    const authUrl = stravaApi.getStravaAuthUrl(
      ENV.STRAVA_CLIENT_ID,
      ENV.STRAVA_REDIRECT_URI,
      STRAVA_AUTH_SCOPE
    );
    window.location.href = authUrl;
  }, []);

  /**
   * Handle Strava OAuth callback
   */
  const handleCallback = useCallback(async (code) => {
    if (!user || connecting || connected) {
      return;
    }

    try {
      setConnecting(true);
      setError(null);
      
      const result = await stravaApi.connectStrava(code);

      if (result.success) {
        setConnected(true);
        // Remove code from URL
        window.history.replaceState({}, document.title, window.location.pathname);
        return true;
      }
      return false;
    } catch (err) {
      console.error('Strava connection failed:', err);
      setError(err);
      throw new Error('Failed to connect Strava. Please try again.');
    } finally {
      setConnecting(false);
    }
  }, [user, connecting, connected]);

  /**
   * Disconnect from Strava
   */
  const disconnect = useCallback(() => {
    setConnected(false);
  }, []);

  /**
   * Check connection on mount
   */
  useEffect(() => {
    if (user) {
      checkConnection();
    }
  }, [user, checkConnection]);

  return {
    connected,
    connecting,
    error,
    connect,
    disconnect,
    checkConnection,
    handleCallback,
  };
};
