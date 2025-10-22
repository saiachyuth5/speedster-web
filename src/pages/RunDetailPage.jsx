/**
 * RunDetailPage Component
 * Displays detailed analysis and chat for a specific run
 */

import { useState, useEffect } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { StatCard } from '../components/common';
import { AnalysisPanel } from '../components/analysis';
import { ChatContainer } from '../components/chat';
import { PageLayout } from '../components/layout';
import { Loading } from '../components/common';
import { useChat, useAnalysis } from '../hooks';
import { formatDate, formatTime, formatDistance, formatPace } from '../utils/formatters';

export const RunDetailPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const location = useLocation();
  const [selectedRun, setSelectedRun] = useState(location.state?.run);
  
  const { messages, loading: chatLoading, sendMessage } = useChat(selectedRun?.id);
  const { analyzing, analyzeRun } = useAnalysis();

  useEffect(() => {
    // If no run in state, try to analyze by ID
    if (!selectedRun && id) {
      // In a real app, you'd fetch the run by ID here
      // For now, navigate back
      navigate('/');
    }
  }, [selectedRun, id, navigate]);

  useEffect(() => {
    // Auto-analyze if not already analyzed
    const analyze = async () => {
      if (selectedRun && !selectedRun.analyzed && !analyzing) {
        try {
          const analyzed = await analyzeRun(selectedRun);
          setSelectedRun(analyzed);
        } catch (error) {
          console.error('Failed to analyze run:', error);
        }
      }
    };
    
    analyze();
  }, [selectedRun, analyzing, analyzeRun]);

  const handleSendMessage = async (message, runData) => {
    await sendMessage(message, runData);
  };

  if (!selectedRun) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loading text="Loading run details..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-r from-teal-700 to-emerald-700 text-white px-6 py-8 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <button 
            onClick={() => navigate('/')}
            className="mb-6 text-teal-200 hover:text-white transition-colors flex items-center text-base"
          >
            ← Back to runs
          </button>
          <h1 className="text-4xl font-bold mb-3">{selectedRun.name}</h1>
          <div className="text-teal-200 mb-8 text-base">
            {formatDate(selectedRun.date)} at {formatTime(selectedRun.date)}
          </div>
          
          <div className="grid grid-cols-4 gap-8">
            <StatCard 
              label="Distance" 
              value={formatDistance(selectedRun.distance)} 
              unit="km" 
            />
            <StatCard 
              label="Pace" 
              value={formatPace(selectedRun.pace)} 
            />
            <StatCard 
              label="HR" 
              value={selectedRun.avgHR || '--'} 
            />
            <StatCard 
              label="Cadence" 
              value={selectedRun.cadence || '--'} 
            />
          </div>
          
          <div className="text-center mt-8 pt-5 border-t border-white/20">
            <span className="text-sm text-teal-100">
              Activity data powered by{' '}
              <a 
                href="https://www.strava.com" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-white hover:text-teal-50 font-semibold underline decoration-white/50 hover:decoration-white transition-colors"
              >
                Strava
              </a>
            </span>
          </div>
        </div>
      </div>

      <PageLayout maxWidth="6xl">
        <div className="space-y-6">
          {analyzing ? (
            <Loading size={40} text="Analyzing your run with AI..." />
          ) : (
            <AnalysisPanel analysis={selectedRun.analysis} />
          )}

          <ChatContainer 
            messages={messages}
            onSendMessage={handleSendMessage}
            loading={chatLoading}
            runData={selectedRun}
          />
        </div>
      </PageLayout>
    </div>
  );
};
