/**
 * App.js - Main Application Component
 * Refactored from 972 lines to ~50 lines!
 * 
 * This file now only handles:
 * - Route configuration
 * - Provider setup
 * - OAuth callback handling
 */

import { BrowserRouter, Routes, Route, Navigate, useSearchParams } from 'react-router-dom';
import { useEffect } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { useStrava } from './hooks';
import ProtectedRoute from './components/ProtectedRoute';
import { HomePage, RunDetailPage, SettingsPage, LoginPage, SignupPage } from './pages';

/**
 * OAuth Callback Handler
 * Handles Strava OAuth redirect
 */
const OAuthHandler = ({ children }) => {
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const { handleCallback } = useStrava();
  
  useEffect(() => {
    const code = searchParams.get('code');
    if (code && user) {
      handleCallback(code);
    }
  }, [searchParams, user, handleCallback]);
  
  return children;
};

/**
 * Main App Component
 */
const App = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <OAuthHandler>
          <Routes>
            {/* Public routes */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            
            {/* Protected routes */}
            <Route path="/" element={
              <ProtectedRoute>
                <HomePage />
              </ProtectedRoute>
            } />
            
            <Route path="/runs/:id" element={
              <ProtectedRoute>
                <RunDetailPage />
              </ProtectedRoute>
            } />
            
            <Route path="/settings" element={
              <ProtectedRoute>
                <SettingsPage />
              </ProtectedRoute>
            } />
            
            {/* Redirect unknown routes */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </OAuthHandler>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
