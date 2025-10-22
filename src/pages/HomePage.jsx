/**
 * HomePage Component
 * Main dashboard showing runs overview
 */

import { useState } from 'react';
import { Settings } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { RunList, RunStats, StravaConnectCard } from '../components/runs';
import { PageLayout } from '../components/layout';
import { useRuns, useStrava, useAnalysis } from '../hooks';
import { filterRunsByTimePeriod } from '../services/dateService';

export const HomePage = () => {
  const navigate = useNavigate();
  const { runs, syncFromStrava } = useRuns();
  const { connected, connecting, connect } = useStrava();
  const { analyzeRun } = useAnalysis();
  const [timePeriod, setTimePeriod] = useState('all-time');

  const filteredRuns = filterRunsByTimePeriod(runs, timePeriod);

  const handleRunClick = async (run) => {
    try {
      const analyzedRun = await analyzeRun(run);
      navigate(`/runs/${run.id}`, { state: { run: analyzedRun } });
    } catch (error) {
      console.error('Failed to analyze run:', error);
      alert(error.message);
    }
  };

  const handleSync = async () => {
    try {
      await syncFromStrava();
    } catch (error) {
      console.error('Failed to sync runs:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-r from-teal-700 to-emerald-700 text-white px-6 py-8 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-4xl font-bold">Speedster</h1>
            <button 
              onClick={() => navigate('/settings')}
              className="p-2 hover:bg-white/10 rounded-lg transition-colors"
            >
              <Settings size={24} />
            </button>
          </div>
          
          <RunStats 
            runs={filteredRuns}
            timePeriod={timePeriod}
            onTimePeriodChange={setTimePeriod}
          />
        </div>
      </div>

      {!connected && runs.length === 0 ? (
        <PageLayout>
          <StravaConnectCard onConnect={connect} connecting={connecting} />
        </PageLayout>
      ) : (
        <>
          {connected && runs.length > 0 && (
            <PageLayout>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-3xl font-bold text-gray-800">Recent Activities</h2>
                <button
                  onClick={handleSync}
                  className="flex items-center text-teal-600 hover:text-teal-700 font-medium text-sm px-4 py-2 rounded-lg hover:bg-teal-50 transition-colors"
                >
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  Sync from Strava
                </button>
              </div>
              
              <RunList runs={filteredRuns} onRunClick={handleRunClick} />
              
              <div className="text-center pb-12 mt-8">
                <a 
                  href="https://www.strava.com" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="inline-flex items-center text-gray-600 hover:text-orange-500 transition-colors"
                >
                  <span className="text-sm">Powered by</span>
                  <svg className="w-16 h-4 ml-1" viewBox="0 0 100 25" fill="currentColor">
                    <path d="M15.387 17.944l-2.089-4.116h-3.065L15.387 24l5.15-10.172h-3.066m-7.008-5.599l2.836 5.598h4.172L10.463 0l-7 13.828h4.169"/>
                  </svg>
                </a>
              </div>
            </PageLayout>
          )}
        </>
      )}
    </div>
  );
};
