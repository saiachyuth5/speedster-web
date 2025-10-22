import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Activity, Heart, TrendingUp, MessageSquare, Settings, ChevronRight, Zap, LogOut, Loader } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { AuthProvider } from './contexts/AuthContext';
import { useAuth } from './contexts/AuthContext';
import { supabase } from './supabaseClient';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import ProtectedRoute from './components/ProtectedRoute';
import axios from 'axios';

// Use environment variable for API URL, fallback to production
const API_BASE_URL = process.env.REACT_APP_API_URL || 'https://speedster-backend.onrender.com';
const STRAVA_CLIENT_ID = '180190';
const STRAVA_REDIRECT_URI = window.location.origin;

console.log('🔧 API Configuration:', {
  API_BASE_URL,
  environment: process.env.NODE_ENV,
  REACT_APP_API_URL: process.env.REACT_APP_API_URL
});

const SpeedsterWebApp = () => {
  const { user, signOut } = useAuth();
  const [currentView, setCurrentView] = useState('home');
  const [runs, setRuns] = useState([]);
  const [selectedRun, setSelectedRun] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [isConnectingStrava, setIsConnectingStrava] = useState(false);
  const [stravaConnected, setStravaConnected] = useState(false);
  const [timePeriod, setTimePeriod] = useState('all-time'); // 'week', 'month', 'all-time'
  const chatEndRef = useRef(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  useEffect(() => {
    if (user) {
      checkStravaConnection();
    }
  }, [user]);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const code = urlParams.get('code');

    if (code && user && !isConnectingStrava && !stravaConnected) {
      handleStravaCallback(code);
    }
  }, [user, isConnectingStrava, stravaConnected]);

  const loadRunsFromDatabase = async () => {
    try {
      if (!user) return;
      
      console.log('📊 Loading runs from database...');
      
      const { data: { session } } = await supabase.auth.getSession();
      
      // Try to load runs from database first
      const { data: dbRuns, error } = await supabase
        .from('runs')
        .select(`
          *,
          run_analyses(id)
        `)
        .eq('user_id', user.id)
        .order('date', { ascending: false })
        .limit(30);

      if (!error && dbRuns && dbRuns.length > 0) {
        console.log(`✅ Loaded ${dbRuns.length} runs from database`);
        
        const mappedRuns = dbRuns.map(run => ({
          id: run.id,
          strava_activity_id: run.strava_activity_id,
          date: new Date(run.date),
          name: run.name,
          distance: run.distance,
          duration: run.duration,
          pace: parseFloat(run.pace),
          avgHR: run.avg_heart_rate,
          cadence: run.cadence,
          elevation: run.elevation_gain,
          analyzed: run.run_analyses && run.run_analyses.length > 0
        }));
        
        setRuns(mappedRuns);
      } else {
        // No runs in database, sync from Strava
        console.log('📥 No runs in database, syncing from Strava...');
        await syncRunsFromStrava();
      }
    } catch (error) {
      console.error('Failed to load runs from database:', error);
      // Fallback to Strava sync
      await syncRunsFromStrava();
    }
  };

  const syncRunsFromStrava = async () => {
    try {
      if (!user) return;
      
      console.log('🔄 Syncing runs from Strava API...');
      
      const { data: { session } } = await supabase.auth.getSession();
      
      const response = await axios.get(`${API_BASE_URL}/api/strava/activities`, {
        headers: {
          Authorization: `Bearer ${session?.access_token}`
        }
      });

      if (response.data && response.data.length > 0) {
        console.log(`✅ Synced ${response.data.length} runs from Strava`);
        
        const mappedRuns = response.data.map(activity => ({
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
          analyzed: activity.analyzed || false
        }));
        
        setRuns(mappedRuns);
      } else {
        setRuns([]);
      }
    } catch (error) {
      console.error('Failed to sync runs from Strava:', error);
      if (error.response?.status !== 400) {
        alert('Failed to load your activities. Please try again later.');
      }
    }
  };
  
  const checkStravaConnection = async () => {
    try {
      if (!user) {
        console.log('⚠️ No user found during Strava connection check');
        return;
      }
      
      console.log('🔍 Checking Strava connection for user:', user.id);
      const { data: profile, error } = await supabase
        .from('user_profiles')
        .select('strava_access_token, strava_token_expires_at')
        .eq('id', user.id)
        .single();
        
      if (error) {
        console.error('❌ Error fetching user profile:', error.message);
      } else {
        console.log('✅ User profile fetched:', {
          hasToken: !!profile?.strava_access_token,
          expiresAt: profile?.strava_token_expires_at
        });
      }

      if (error || !profile?.strava_access_token) {
        setStravaConnected(false);
        setRuns([]);
        return;
      }

      // Check if token is expired
      const expiresAt = new Date(profile.strava_token_expires_at);
      const now = new Date();

      if (expiresAt <= now) {
        console.log('⚠️ Strava token expired, refreshing...');
        try {
          await refreshStravaToken();
          setStravaConnected(true);
          await loadRunsFromDatabase(); // Load from DB first
        } catch (refreshError) {
          console.error('❌ Token refresh failed:', refreshError);
          setStravaConnected(false);
          setRuns([]);
          return;
        }
      } else {
        setStravaConnected(true);
        await loadRunsFromDatabase(); // Load from DB first
      }
    } catch (error) {
      console.error('Failed to check Strava connection:', error);
      setStravaConnected(false);
      setRuns([]);
    }
  };

  const refreshStravaToken = async () => {
    try {
      const { data: profile } = await supabase
        .from('user_profiles')
        .select('strava_refresh_token, id')
        .eq('id', user.id)
        .single();

      if (!profile?.strava_refresh_token) {
        throw new Error('No refresh token found');
      }

      console.log('🔄 Refreshing Strava token...');

      // Exchange refresh token for new access token
      console.log('🔑 Using client secret:', process.env.STRAVA_CLIENT_SECRET ? 'Present' : 'Missing');
      const response = await axios.post('https://www.strava.com/oauth/token', {
        client_id: process.env.STRAVA_CLIENT_ID,
        client_secret: process.env.STRAVA_CLIENT_SECRET || 'your_secret_here',
        grant_type: 'refresh_token',
        refresh_token: profile.strava_refresh_token
      });

      const { access_token, refresh_token, expires_at } = response.data;

      // Update database with new tokens
      await supabase
        .from('user_profiles')
        .update({
          strava_access_token: access_token,
          strava_refresh_token: refresh_token,
          strava_token_expires_at: new Date(expires_at * 1000).toISOString(),
          updated_at: new Date().toISOString()
        })
        .eq('id', user.id);

      console.log('✅ Strava token refreshed successfully');
      return access_token;
    } catch (error) {
      console.error('❌ Failed to refresh Strava token:', error);
      throw error;
    }
  };

  const handleLogout = async () => {
    try {
      await signOut();
      setRuns([]);
      setSelectedRun(null);
      setChatMessages([]);
      setCurrentView('home');
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${String(secs).padStart(2, '0')}`;
  };

  const formatPace = (pace) => {
    const mins = Math.floor(pace);
    const secs = Math.floor((pace - mins) * 60);
    return `${mins}:${String(secs).padStart(2, '0')} /km`;
  };

  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  const getFilteredRuns = () => {
    const now = new Date();
    
    switch (timePeriod) {
      case 'week': {
        const weekAgo = new Date(now);
        weekAgo.setDate(now.getDate() - 7);
        return runs.filter(run => run.date >= weekAgo);
      }
      case 'month': {
        const monthAgo = new Date(now);
        monthAgo.setMonth(now.getMonth() - 1);
        return runs.filter(run => run.date >= monthAgo);
      }
      case 'all-time':
      default:
        return runs;
    }
  };

  const getDateRangeLabel = () => {
    const now = new Date();
    
    switch (timePeriod) {
      case 'week': {
        const weekAgo = new Date(now);
        weekAgo.setDate(now.getDate() - 7);
        return `${weekAgo.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${now.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
      }
      case 'month': {
        const monthAgo = new Date(now);
        monthAgo.setMonth(now.getMonth() - 1);
        return `${monthAgo.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${now.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
      }
      case 'all-time':
      default:
        return 'All Time';
    }
  };

  const getPeriodLabel = () => {
    switch (timePeriod) {
      case 'week':
        return 'This Week';
      case 'month':
        return 'This Month';
      case 'all-time':
      default:
        return 'All Time';
    }
  };

  const handleStravaConnect = () => {
    const authUrl = `https://www.strava.com/oauth/authorize?client_id=${STRAVA_CLIENT_ID}&redirect_uri=${STRAVA_REDIRECT_URI}&response_type=code&scope=read,activity:read_all`;
    window.location.href = authUrl;
  };

  const handleStravaCallback = async (code) => {
    try {
      setIsConnectingStrava(true);
      const { data: { session } } = await supabase.auth.getSession();
      
      const response = await axios.post(
        `${API_BASE_URL}/api/strava/connect`,
        { code },
        {
          headers: {
            Authorization: `Bearer ${session?.access_token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.data.success) {
        setStravaConnected(true);
        // Remove code from URL
        window.history.replaceState({}, document.title, window.location.pathname);
        // Load runs after connection
        await syncRunsFromStrava();
      }
    } catch (error) {
      console.error('Strava connection failed:', error);
      alert('Failed to connect Strava. Please try again.');
    } finally {
      setIsConnectingStrava(false);
    }
  };

  const handleSendMessage = async () => {
    if (!chatInput.trim() || !selectedRun) return;
    
    const userMessage = { role: 'user', content: chatInput };
    const updatedMessages = [...chatMessages, userMessage];
    setChatMessages(updatedMessages);
    setChatInput('');
    setAnalysisLoading(true);

    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      
      const response = await axios.post(`${API_BASE_URL}/api/chat`, {
        question: chatInput,
        runData: selectedRun
      }, {
        headers: {
          Authorization: `Bearer ${session?.access_token}`
        }
      });

      const aiMessage = {
        role: 'assistant',
        content: response.data.answer
      };
      
      // Update chat messages with AI response
      setChatMessages(prev => [...prev, aiMessage]);
      
      // The backend automatically saves to database, so we just need to update UI
      console.log('✅ Message sent and conversation updated');
    } catch (error) {
      console.error('Chat API error:', error);
      const errorMessage = {
        role: 'assistant',
        content: 'Sorry, I encountered an error processing your message. Please try again.'
      };
      setChatMessages(prev => [...prev, errorMessage]);
    } finally {
      setAnalysisLoading(false);
    }
  };

  const loadConversation = async (runId) => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      // Load conversation from database
      const { data: conversation, error } = await supabase
        .from('conversations')
        .select('messages')
        .eq('user_id', user.id)
        .eq('run_id', runId)
        .single();
      
      if (!error && conversation?.messages) {
        console.log(`✅ Loaded ${conversation.messages.length} messages from conversation`);
        setChatMessages(conversation.messages);
      } else {
        console.log('📝 No existing conversation found, starting fresh');
        setChatMessages([]);
      }
    } catch (error) {
      console.error('Failed to load conversation:', error);
      setChatMessages([]);
    }
  };

  const analyzeRun = async (run) => {
    setSelectedRun(run);
    setCurrentView('detail');
    setChatMessages([]);
    
    // Load existing conversation
    await loadConversation(run.id);
    
    try {
      setAnalysisLoading(true);
      const {
        data: { session },
      } = await supabase.auth.getSession();
      
      const response = await axios.post(
        `${API_BASE_URL}/api/runs/analyze`, 
        { runData: run },
        {
          headers: {
            Authorization: `Bearer ${session?.access_token}`
          }
        }
      );
      
      const updatedRun = {
        ...run,
        analyzed: true,
        analysis: response.data
      };
      
      setSelectedRun(updatedRun);
      setRuns(prev => prev.map(r => r.id === run.id ? updatedRun : r));
    } catch (error) {
      console.error('Failed to analyze run:', error);
      alert('Failed to analyze your run. Please try again later.');
    } finally {
      setAnalysisLoading(false);
    }
  };

  if (currentView === 'home') {
    const filteredRuns = getFilteredRuns();
    const weeklyDistance = filteredRuns.reduce((sum, run) => sum + run.distance, 0) / 1000;
    const avgPace = filteredRuns.length > 0 
      ? filteredRuns.reduce((sum, run) => sum + run.pace, 0) / filteredRuns.length 
      : 0;

    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-gradient-to-r from-teal-700 to-emerald-700 text-white px-6 py-8 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="flex justify-between items-center mb-8">
              <h1 className="text-4xl font-bold">Speedster</h1>
              <button 
                onClick={() => setCurrentView('settings')}
                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
              >
                <Settings size={24} />
              </button>
            </div>
            
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 border border-white/20">
              <div className="flex justify-between items-center mb-6">
                <span className="text-lg text-teal-100 font-medium">{getPeriodLabel()}</span>
                <div className="flex items-center gap-3">
                  <span className="text-sm text-teal-200">{getDateRangeLabel()}</span>
                  <select
                    value={timePeriod}
                    onChange={(e) => setTimePeriod(e.target.value)}
                    className="bg-white/20 text-white text-sm px-4 py-2 rounded-lg border border-white/30 focus:outline-none focus:ring-2 focus:ring-white/50 cursor-pointer hover:bg-white/30 transition-colors"
                  >
                    <option value="week" className="bg-teal-700 text-white">Week</option>
                    <option value="month" className="bg-teal-700 text-white">Month</option>
                    <option value="all-time" className="bg-teal-700 text-white">All Time</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-8">
                <div>
                  <div className="text-5xl font-bold mb-1">{weeklyDistance.toFixed(1)}</div>
                  <div className="text-teal-200 text-base">km</div>
                </div>
                <div>
                  <div className="text-5xl font-bold mb-1">{filteredRuns.length}</div>
                  <div className="text-teal-200 text-base">runs</div>
                </div>
                <div>
                  <div className="text-5xl font-bold mb-1">{avgPace > 0 ? formatPace(avgPace) : '--'}</div>
                  <div className="text-teal-200 text-base">avg pace</div>
                </div>
              </div>
              <div className="mt-6 pt-4 border-t border-white/10 text-center">
                <span className="text-xs text-teal-200">
                  Powered by{' '}
                  <a 
                    href="https://www.strava.com" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-white hover:text-teal-50 font-medium underline decoration-white/40 hover:decoration-white/70 transition-colors"
                  >
                    Strava
                  </a>
                </span>
              </div>
            </div>
          </div>
        </div>

        {!stravaConnected && runs.length === 0 && (
          <div className="max-w-7xl mx-auto px-6 py-12 lg:px-8">
            <div className="bg-white rounded-2xl p-12 shadow-lg border-2 border-teal-200 text-center max-w-2xl mx-auto">
              <div className="w-20 h-20 mx-auto mb-6 bg-orange-100 rounded-full flex items-center justify-center">
                <Activity className="text-orange-600" size={40} />
              </div>
              <h2 className="text-2xl font-bold text-gray-800 mb-3">Connect Your Strava Account</h2>
              <p className="text-gray-600 mb-6 max-w-md mx-auto">
                Link your Strava account to import your runs and get AI-powered coaching insights.
              </p>
              <button
                onClick={handleStravaConnect}
                disabled={isConnectingStrava}
                className="bg-orange-500 text-white py-3 px-8 rounded-lg font-semibold hover:bg-orange-600 transition-colors disabled:opacity-50 inline-flex items-center"
              >
                {isConnectingStrava ? (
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
          </div>
        )}

        {stravaConnected && runs.length > 0 && (
          <div className="max-w-7xl mx-auto px-6 py-8 lg:px-8">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-3xl font-bold text-gray-800">Recent Activities</h2>
              <button
                onClick={syncRunsFromStrava}
                className="flex items-center text-teal-600 hover:text-teal-700 font-medium text-sm px-4 py-2 rounded-lg hover:bg-teal-50 transition-colors"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                Sync from Strava
              </button>
            </div>
            <div className="grid gap-5">
              {filteredRuns.map(run => (
                <div
                key={run.id}
                onClick={() => analyzeRun(run)}
                className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 hover:border-teal-400 hover:shadow-md transition-all cursor-pointer"
              >
                <div className="flex justify-between items-start mb-5">
                  <div>
                    <h3 className="text-xl font-semibold text-gray-800 mb-1">{run.name}</h3>
                    <div className="text-gray-500 text-base">{formatDate(run.date)}</div>
                    <div className="text-gray-400 text-sm">{formatTime(run.date)}</div>
                  </div>
                  {run.analyzed && (
                    <div className="flex items-center text-teal-600 text-sm bg-teal-50 px-4 py-2 rounded-full">
                      <Zap size={16} className="mr-1" />
                      <span>Analyzed</span>
                    </div>
                  )}
                </div>
                
                <div className="grid grid-cols-4 gap-6 mb-5">
                  <div>
                    <div className="text-xs text-gray-500 mb-1">Distance</div>
                    <div className="font-semibold text-gray-800 text-lg">{(run.distance / 1000).toFixed(1)} km</div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-500 mb-1">Duration</div>
                    <div className="font-semibold text-gray-800 text-lg">{formatDuration(run.duration)}</div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-500 mb-1">Pace</div>
                    <div className="font-semibold text-gray-800 text-lg">{formatPace(run.pace)}</div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-500 mb-1">Avg HR</div>
                    <div className="font-semibold text-gray-800 text-lg">{run.avgHR}</div>
                  </div>
                </div>
                
                <div className="flex items-center text-teal-600 text-sm font-medium">
                  <span>View {run.analyzed ? 'Analysis' : 'Details'}</span>
                  <ChevronRight size={18} className="ml-1" />
                </div>
              </div>
            ))}
          </div>
          <div className="text-center pb-12">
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
        </div>
        )}
      </div>
    );
  }

  if (currentView === 'detail' && selectedRun) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-gradient-to-r from-teal-700 to-emerald-700 text-white px-6 py-8 lg:px-8">
          <div className="max-w-6xl mx-auto">
            <button 
              onClick={() => setCurrentView('home')}
              className="mb-6 text-teal-200 hover:text-white transition-colors flex items-center text-base"
            >
              ← Back to runs
            </button>
            <h1 className="text-4xl font-bold mb-3">{selectedRun.name}</h1>
            <div className="text-teal-200 mb-8 text-base">{formatDate(selectedRun.date)} at {formatTime(selectedRun.date)}</div>
            
            <div className="grid grid-cols-4 gap-8">
              <div>
                <div className="text-sm text-teal-200 mb-1">Distance</div>
                <div className="text-3xl font-bold">{(selectedRun.distance / 1000).toFixed(1)} km</div>
              </div>
              <div>
                <div className="text-sm text-teal-200 mb-1">Pace</div>
                <div className="text-3xl font-bold">{formatPace(selectedRun.pace)}</div>
              </div>
              <div>
                <div className="text-sm text-teal-200 mb-1">HR</div>
                <div className="text-3xl font-bold">{selectedRun.avgHR}</div>
              </div>
              <div>
                <div className="text-sm text-teal-200 mb-1">Cadence</div>
                <div className="text-3xl font-bold">{selectedRun.cadence}</div>
              </div>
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

        <div className="max-w-6xl mx-auto px-6 py-8 lg:px-8 space-y-6">
          {analysisLoading ? (
            <div className="bg-white rounded-xl p-12 shadow-sm border border-gray-200 text-center">
              <Loader className="animate-spin mx-auto mb-4 text-teal-600" size={40} />
              <p className="text-gray-600">Analyzing your run with AI...</p>
            </div>
          ) : selectedRun.analysis ? (
            <>
              <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-200">
                <div className="flex items-center mb-6">
                  <Zap className="text-teal-600 mr-2" size={28} />
                  <h2 className="text-2xl font-bold text-gray-800">AI Analysis</h2>
                </div>
                <p className="text-gray-700 mb-8 leading-relaxed text-lg">{selectedRun.analysis.summary}</p>
                
                <div className="space-y-4">
                  {selectedRun.analysis.insights && selectedRun.analysis.insights.map(({ title, detail, type }, idx) => {
                    const borderColor = type === 'tip' ? 'border-blue-500' :
                                      type === 'positive' ? 'border-green-500' :
                                      type === 'warning' ? 'border-yellow-500' : 'border-teal-500';
                    
                    return (
                      <div key={idx} className={`bg-gray-50 rounded-lg p-4 border-l-4 ${borderColor}`}>
                        <div className="font-semibold text-gray-800 mb-1">{title}</div>
                        <div className="text-gray-600 text-sm">{detail}</div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-200">
                <h3 className="font-bold text-gray-800 mb-6 text-xl">Recommendations</h3>
                <ul className="space-y-5">
                  {selectedRun.analysis.recommendations && selectedRun.analysis.recommendations.map(({ title, detail }, idx) => (
                    <li key={idx} className="text-gray-700">
                      <div className="font-semibold mb-1">{title}</div>
                      <div className="text-gray-600 text-sm">{detail}</div>
                    </li>
                  ))}
                </ul>
              </div>
            </>
          ) : (
            <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-200 text-center">
              <p className="text-gray-600">No analysis available yet.</p>
            </div>
          )}

          <div className="bg-gradient-to-br from-teal-50 to-emerald-50 rounded-2xl p-8 border border-teal-200 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center">
                <div className="bg-teal-600 p-2 rounded-lg mr-3">
                  <MessageSquare className="text-white" size={24} />
                </div>
                <div>
                  <h3 className="font-bold text-gray-800 text-xl">AI Coach Chat</h3>
                  <p className="text-sm text-gray-600">Ask anything about your run</p>
                </div>
              </div>
              {chatMessages.length > 0 && (
                <span className="text-sm text-teal-600 font-medium bg-white px-3 py-1 rounded-full">
                  {chatMessages.length} messages
                </span>
              )}
            </div>
            
            <div className="bg-white rounded-xl p-4 mb-4 max-h-96 overflow-y-auto shadow-inner chat-scroll" style={{ minHeight: '200px' }}>
              {chatMessages.length === 0 && !analysisLoading ? (
                <div className="flex flex-col items-center justify-center h-full py-8 text-center">
                  <div className="bg-teal-100 p-4 rounded-full mb-4">
                    <MessageSquare className="text-teal-600" size={32} />
                  </div>
                  <p className="text-gray-600 mb-2 font-medium">Start a conversation</p>
                  <p className="text-sm text-gray-500 max-w-md">
                    Ask about your pace, heart rate, form, or get tips for improvement
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {chatMessages.map((msg, idx) => {
                    const isUser = msg.role === 'user';
                    const messageText = msg.content || msg.text || '';
                    
                    return (
                      <div key={idx} className={`flex ${isUser ? 'justify-end' : 'justify-start'} animate-fadeIn`}>
                        <div className={`flex gap-3 max-w-[80%] ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
                          <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                            isUser ? 'bg-teal-600' : 'bg-gradient-to-br from-purple-500 to-pink-500'
                          }`}>
                            {isUser ? (
                              <span className="text-white text-sm font-semibold">You</span>
                            ) : (
                              <span className="text-white text-sm font-semibold">AI</span>
                            )}
                          </div>
                          <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
                            <div className={`px-4 py-3 rounded-2xl shadow-sm ${
                              isUser 
                                ? 'bg-teal-600 text-white rounded-br-none' 
                                : 'bg-gray-100 text-gray-800 border border-gray-200 rounded-bl-none'
                            }`}>
                              <p className="text-sm leading-relaxed whitespace-pre-wrap">{messageText}</p>
                            </div>
                            {msg.timestamp && (
                              <span className="text-xs text-gray-400 mt-1 px-2">
                                {new Date(msg.timestamp).toLocaleTimeString('en-US', { 
                                  hour: '2-digit', 
                                  minute: '2-digit' 
                                })}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  {analysisLoading && (
                    <div className="flex justify-start animate-fadeIn">
                      <div className="flex gap-3 max-w-[80%]">
                        <div className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center bg-gradient-to-br from-purple-500 to-pink-500">
                          <span className="text-white text-sm font-semibold">AI</span>
                        </div>
                        <div className="bg-gray-100 border border-gray-200 px-4 py-3 rounded-2xl rounded-bl-none shadow-sm">
                          <div className="flex items-center gap-2">
                            <Loader className="animate-spin text-teal-600" size={16} />
                            <span className="text-sm text-gray-600">Thinking...</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                  <div ref={chatEndRef} />
                </div>
              )}
            </div>
            
            <div className="flex gap-3">
              <div className="flex-1 relative">
                <input
                  type="text"
                  placeholder="Ask about your pace, form, heart rate, or training tips..."
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && !e.shiftKey && handleSendMessage()}
                  className="w-full px-4 py-3 pr-12 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all"
                  disabled={analysisLoading}
                />
                <div className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                  <MessageSquare size={20} />
                </div>
              </div>
              <button
                onClick={handleSendMessage}
                disabled={!chatInput.trim() || analysisLoading}
                className="bg-gradient-to-r from-teal-600 to-emerald-600 text-white px-8 py-3 rounded-xl hover:from-teal-700 hover:to-emerald-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed font-semibold shadow-sm hover:shadow-md flex items-center gap-2"
              >
                {analysisLoading ? (
                  <>
                    <Loader className="animate-spin" size={20} />
                    Sending...
                  </>
                ) : (
                  <>
                    Send
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                    </svg>
                  </>
                )}
              </button>
            </div>
            
            {chatMessages.length === 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  onClick={() => {
                    setChatInput("How can I improve my pace?");
                    setTimeout(() => document.querySelector('input[type="text"]')?.focus(), 100);
                  }}
                  className="text-sm bg-white text-teal-600 px-4 py-2 rounded-lg border border-teal-200 hover:bg-teal-50 transition-colors"
                >
                  💨 Improve pace
                </button>
                <button
                  onClick={() => {
                    setChatInput("Is my heart rate in the right zone?");
                    setTimeout(() => document.querySelector('input[type="text"]')?.focus(), 100);
                  }}
                  className="text-sm bg-white text-teal-600 px-4 py-2 rounded-lg border border-teal-200 hover:bg-teal-50 transition-colors"
                >
                  ❤️ Heart rate zones
                </button>
                <button
                  onClick={() => {
                    setChatInput("What should I focus on in my next run?");
                    setTimeout(() => document.querySelector('input[type="text"]')?.focus(), 100);
                  }}
                  className="text-sm bg-white text-teal-600 px-4 py-2 rounded-lg border border-teal-200 hover:bg-teal-50 transition-colors"
                >
                  🎯 Next run tips
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (currentView === 'settings') {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-gradient-to-r from-teal-700 to-emerald-700 text-white px-6 py-8 lg:px-8">
          <div className="max-w-5xl mx-auto">
            <button 
              onClick={() => setCurrentView('home')}
              className="mb-6 text-teal-200 hover:text-white transition-colors flex items-center text-base"
            >
              ← Back
            </button>
            <h1 className="text-4xl font-bold">Settings</h1>
          </div>
        </div>

        <div className="max-w-5xl mx-auto px-6 py-8 lg:px-8 space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <h3 className="font-bold text-gray-800 text-xl">Connected Services</h3>
            </div>
            <div className="p-8">
              <div className="flex justify-between items-center">
                <div>
                  <div className="font-semibold text-gray-800 text-lg">Strava</div>
                  <div className={`text-base mt-1 ${stravaConnected ? 'text-green-600' : 'text-gray-500'}`}>
                    {stravaConnected ? 'Connected' : 'Not Connected'}
                  </div>
                </div>
                {stravaConnected ? (
                  <button 
                    className="flex items-center text-red-600 hover:text-red-700 font-medium text-base px-4 py-2 rounded-lg hover:bg-red-50 transition-colors"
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
      </div>
    );
  }

  return null;
};

const App = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          
          {/* Protected route */}
          <Route path="/" element={
            <ProtectedRoute>
              <SpeedsterWebApp />
            </ProtectedRoute>
          } />
          
          {/* Redirect unknown routes */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;