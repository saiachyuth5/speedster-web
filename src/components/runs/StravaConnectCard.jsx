/**
 * StravaConnectCard Component
 * Card to connect Strava account
 */

import { Activity, Loader } from 'lucide-react';

export const StravaConnectCard = ({ onConnect, connecting }) => {
  return (
    <div className="bg-white rounded-2xl p-12 shadow-lg border-2 border-teal-200 text-center max-w-2xl mx-auto">
      <div className="w-20 h-20 mx-auto mb-6 bg-orange-100 rounded-full flex items-center justify-center">
        <Activity className="text-orange-600" size={40} />
      </div>
      <h2 className="text-2xl font-bold text-gray-800 mb-3">Connect Your Strava Account</h2>
      <p className="text-gray-600 mb-6 max-w-md mx-auto">
        Link your Strava account to import your runs and get AI-powered coaching insights.
      </p>
      <button
        onClick={onConnect}
        disabled={connecting}
        className="bg-orange-500 text-white py-3 px-8 rounded-lg font-semibold hover:bg-orange-600 transition-colors disabled:opacity-50 inline-flex items-center"
      >
        {connecting ? (
          <>
            <Loader className="animate-spin mr-2" size={20} />
            Connecting...
          </>
        ) : (
          <>
            <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24" fill="currentColor">
              <path d="M15.387 17.944l-2.089-4.116h-3.065L15.387 24l5.15-10.172h-3.066m-7.008-5.599l2.836 5.598h4.172L10.463 0l-7 13.828h4.169"/>
            </svg>
            Connect with Strava
          </>
        )}
      </button>
    </div>
  );
};
