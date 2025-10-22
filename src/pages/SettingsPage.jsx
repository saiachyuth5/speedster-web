/**
 * SettingsPage Component
 * User settings and account management
 */

import { useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useStrava, useRuns } from '../hooks';
import { PageLayout } from '../components/layout';

export const SettingsPage = () => {
  const navigate = useNavigate();
  const { signOut } = useAuth();
  const { connected, connect } = useStrava();
  const { runs } = useRuns();

  const handleLogout = async () => {
    try {
      await signOut();
      navigate('/login');
    } catch (error) {
      console.error('Error signing out:', error);
      alert('Failed to logout. Please try again.');
    }
  };

  const handleStravaConnect = () => {
    connect();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-r from-teal-700 to-emerald-700 text-white px-6 py-8 lg:px-8">
        <div className="max-w-5xl mx-auto">
          <button 
            onClick={() => navigate('/')}
            className="mb-6 text-teal-200 hover:text-white transition-colors flex items-center text-base"
          >
            ← Back
          </button>
          <h1 className="text-4xl font-bold">Settings</h1>
        </div>
      </div>

      <PageLayout maxWidth="5xl">
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <h3 className="font-bold text-gray-800 text-xl">Connected Services</h3>
            </div>
            <div className="p-8">
              <div className="flex justify-between items-center">
                <div>
                  <div className="font-semibold text-gray-800 text-lg">Strava</div>
                  <div className={`text-base mt-1 ${connected ? 'text-green-600' : 'text-gray-500'}`}>
                    {connected ? 'Connected' : 'Not Connected'}
                  </div>
                </div>
                {connected ? (
                  <button 
                    className="flex items-center text-red-600 hover:text-red-700 font-medium text-base px-4 py-2 rounded-lg hover:bg-red-50 transition-colors"
                    onClick={() => alert('Disconnect functionality coming soon')}
                  >
                    <LogOut size={20} className="mr-2" />
                    Disconnect
                  </button>
                ) : (
                  <button 
                    onClick={handleStravaConnect}
                    className="flex items-center text-orange-500 hover:text-orange-600 font-medium text-base px-4 py-2 rounded-lg hover:bg-orange-50 transition-colors"
                  >
                    <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M15.387 17.944l-2.089-4.116h-3.065L15.387 24l5.15-10.172h-3.066m-7.008-5.599l2.836 5.598h4.172L10.463 0l-7 13.828h4.169"/>
                    </svg>
                    Connect Strava
                  </button>
                )}
              </div>
            </div>
            <div className="p-8 border-t border-gray-200">
              <button 
                onClick={handleLogout}
                className="flex items-center text-red-600 hover:text-red-700 font-medium text-base px-4 py-2 rounded-lg hover:bg-red-50 transition-colors"
              >
                <LogOut size={20} className="mr-2" />
                Logout
              </button>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <h3 className="font-bold text-gray-800 text-xl">About</h3>
            </div>
            <div className="p-8 space-y-4 text-base text-gray-600">
              <div className="flex justify-between">
                <span>Version</span>
                <span className="font-medium">1.0.0</span>
              </div>
              <div className="flex justify-between">
                <span>Total Runs Analyzed</span>
                <span className="font-medium">{runs.filter(r => r.analyzed).length}</span>
              </div>
            </div>
          </div>
        </div>
      </PageLayout>
    </div>
  );
};
