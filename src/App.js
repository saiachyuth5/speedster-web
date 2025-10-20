import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Activity, Heart, TrendingUp, MessageSquare, Settings, ChevronRight, Zap, LogOut, Loader } from 'lucide-react';
import { useState, useEffect } from 'react';
import { AuthProvider } from './contexts/AuthContext';
import { useAuth } from './contexts/AuthContext';
import { supabase } from './supabaseClient';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import ProtectedRoute from './components/ProtectedRoute';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:3001';
const STRAVA_CLIENT_ID = '180190'; // Replace with your Strava client ID
const STRAVA_REDIRECT_URI = 'http://localhost:3000';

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

  const loadRuns = async () => {
    try {
      if (!user) return;
      
      const { data: { session } } = await supabase.auth.getSession();
      
      const response = await axios.get(`${API_BASE_URL}/api/strava/activities`, {
        headers: {
          Authorization: `Bearer ${session?.access_token}`
        }
      });

      if (response.data && response.data.length > 0) {
        const mappedRuns = response.data.map(activity => ({
          id: activity.id,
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
      console.error('Failed to load runs:', error);
      // If 400 error (Strava not connected), don't show alert
      if (error.response?.status !== 400) {
        alert('Failed to load your activities. Please try again later.');
      }
    }
  };

  const checkStravaConnection = async () => {
    try {
      if (!user) return;
      
      // Check if user has Strava token in database
      const { data: profile, error } = await supabase
        .from('user_profiles')
        .select('strava_access_token')
        .eq('id', user.id)
        .single();

      if (!error && profile?.strava_access_token) {
        // Strava is connected, load runs
        setStravaConnected(true);
        await loadRuns();
      } else {
        // Strava not connected
        setStravaConnected(false);
        setRuns([]);
      }
    } catch (error) {
      console.error('Failed to check Strava connection:', error);
      setStravaConnected(false);
      setRuns([]);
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
        await loadRuns();
      }
    } catch (error) {
      console.error('Strava connection failed:', error);
      alert('Failed to connect Strava. Please try again.');
    } finally {
      setIsConnectingStrava(false);
    }
  };

  const handleSendMessage = async () => {
    if (!chatInput.trim()) return;
    
    const userMessage = { type: 'user', text: chatInput };
    setChatMessages([...chatMessages, userMessage]);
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
        type: 'ai',
        text: response.data.message
      };
      setChatMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error('Chat API error:', error);
      const errorMessage = {
        type: 'ai',
        text: 'Sorry, I encountered an error processing your message. Please try again.'
      };
      setChatMessages(prev => [...prev, errorMessage]);
    } finally {
      setAnalysisLoading(false);
    }
  };

  const analyzeRun = async (run) => {
    setSelectedRun(run);
    setCurrentView('detail');
    setChatMessages([]);
    
    if (!run.analyzed) {
      try {
        setAnalysisLoading(true);
        const {
          data: { session },
        } = await supabase.auth.getSession();
        
        const response = await axios.post(
          `${API_BASE_URL}/api/analyze-run`, 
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
    }
  };

  if (currentView === 'home') {
    const weeklyDistance = runs.reduce((sum, run) => sum + run.distance, 0) / 1000;
    const avgPace = runs.reduce((sum, run) => sum + run.pace, 0) / runs.length;

    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-gradient-to-r from-teal-700 to-emerald-700 text-white p-6">
          <div className="max-w-6xl mx-auto">
            <div className="flex justify-between items-center mb-6">
              <h1 className="text-3xl font-bold">Speedster</h1>
              <button 
                onClick={() => setCurrentView('settings')}
                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
              >
                <Settings size={24} />
              </button>
            </div>
            
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
              <div className="flex justify-between items-center mb-4">
                <span className="text-teal-200">This Week</span>
                <span className="text-sm text-teal-200">Oct 1 - Oct 5</span>
              </div>
              <div className="grid grid-cols-3 gap-6">
                <div>
                  <div className="text-3xl font-bold">{weeklyDistance.toFixed(1)}</div>
                  <div className="text-teal-200 text-sm">km</div>
                </div>
                <div>
                  <div className="text-3xl font-bold">{runs.length}</div>
                  <div className="text-teal-200 text-sm">runs</div>
                </div>
                <div>
                  <div className="text-3xl font-bold">{formatPace(avgPace)}</div>
                  <div className="text-teal-200 text-sm">avg pace</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {!stravaConnected && runs.length === 0 && (
          <div className="max-w-6xl mx-auto p-6">
            <div className="bg-white rounded-2xl p-8 shadow-lg border-2 border-teal-200 text-center">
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
          <div className="max-w-6xl mx-auto p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Recent Activities</h2>
            <div className="grid gap-4">
              {runs.map(run => (
                <div
                key={run.id}
                onClick={() => analyzeRun(run)}
                className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 hover:border-teal-400 hover:shadow-md transition-all cursor-pointer"
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800">{run.name}</h3>
                    <div className="text-gray-500 text-sm">{formatDate(run.date)}</div>
                    <div className="text-gray-400 text-xs">{formatTime(run.date)}</div>
                  </div>
                  {run.analyzed && (
                    <div className="flex items-center text-teal-600 text-sm bg-teal-50 px-3 py-1 rounded-full">
                      <Zap size={14} className="mr-1" />
                      <span>Analyzed</span>
                    </div>
                  )}
                </div>
                
                <div className="grid grid-cols-4 gap-4 mb-4">
                  <div>
                    <div className="text-xs text-gray-500">Distance</div>
                    <div className="font-semibold text-gray-800">{(run.distance / 1000).toFixed(1)} km</div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-500">Duration</div>
                    <div className="font-semibold text-gray-800">{formatDuration(run.duration)}</div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-500">Pace</div>
                    <div className="font-semibold text-gray-800">{formatPace(run.pace)}</div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-500">Avg HR</div>
                    <div className="font-semibold text-gray-800">{run.avgHR}</div>
                  </div>
                </div>
                
                <div className="flex items-center text-teal-600 text-sm font-medium">
                  <span>View {run.analyzed ? 'Analysis' : 'Details'}</span>
                  <ChevronRight size={16} className="ml-1" />
                </div>
              </div>
            ))}
          </div>
        </div>
        )}
      </div>
    );
  }

  if (currentView === 'detail' && selectedRun) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-gradient-to-r from-teal-700 to-emerald-700 text-white p-6">
          <div className="max-w-4xl mx-auto">
            <button 
              onClick={() => setCurrentView('home')}
              className="mb-4 text-teal-200 hover:text-white transition-colors"
            >
              ← Back to runs
            </button>
            <h1 className="text-3xl font-bold mb-2">{selectedRun.name}</h1>
            <div className="text-teal-200 mb-6">{formatDate(selectedRun.date)} at {formatTime(selectedRun.date)}</div>
            
            <div className="grid grid-cols-4 gap-4">
              <div>
                <div className="text-sm text-teal-200">Distance</div>
                <div className="text-xl font-bold">{(selectedRun.distance / 1000).toFixed(1)} km</div>
              </div>
              <div>
                <div className="text-sm text-teal-200">Pace</div>
                <div className="text-xl font-bold">{formatPace(selectedRun.pace)}</div>
              </div>
              <div>
                <div className="text-sm text-teal-200">HR</div>
                <div className="text-xl font-bold">{selectedRun.avgHR}</div>
              </div>
              <div>
                <div className="text-sm text-teal-200">Cadence</div>
                <div className="text-xl font-bold">{selectedRun.cadence}</div>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-4xl mx-auto p-6 space-y-6">
          {analysisLoading ? (
            <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-200 text-center">
              <Loader className="animate-spin mx-auto mb-4 text-teal-600" size={40} />
              <p className="text-gray-600">Analyzing your run with AI...</p>
            </div>
          ) : selectedRun.analysis ? (
            <>
              <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
                <div className="flex items-center mb-4">
                  <Zap className="text-teal-600 mr-2" size={24} />
                  <h2 className="text-xl font-bold text-gray-800">AI Analysis</h2>
                </div>
                <p className="text-gray-700 mb-6 leading-relaxed">{selectedRun.analysis.summary}</p>
                
                <div className="space-y-3">
                  {selectedRun.analysis.insights.map(({ title, detail, type }, idx) => {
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

              <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
                <h3 className="font-bold text-gray-800 mb-4">Recommendations</h3>
                <ul className="space-y-4">
                  {selectedRun.analysis.recommendations.map(({ title, detail }, idx) => (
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

          <div className="bg-teal-50 rounded-xl p-6 border-2 border-teal-200">
            <div className="flex items-center mb-4">
              <MessageSquare className="text-teal-600 mr-2" size={24} />
              <h3 className="font-bold text-gray-800">Ask About This Run</h3>
            </div>
            
            <div className="space-y-3 mb-4 max-h-64 overflow-y-auto">
              {chatMessages.map((msg, idx) => (
                <div key={idx} className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-md p-3 rounded-lg ${
                    msg.type === 'user' 
                      ? 'bg-teal-600 text-white' 
                      : 'bg-white text-gray-700 border border-gray-200'
                  }`}>
                    {msg.text}
                  </div>
                </div>
              ))}
              {analysisLoading && (
                <div className="flex justify-start">
                  <div className="bg-white text-gray-700 border border-gray-200 p-3 rounded-lg">
                    <Loader className="animate-spin" size={20} />
                  </div>
                </div>
              )}
            </div>
            
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Ask about pain, form, or improvements..."
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-teal-500"
              />
              <button
                onClick={handleSendMessage}
                disabled={!chatInput.trim() || analysisLoading}
                className="bg-teal-600 text-white px-6 py-3 rounded-lg hover:bg-teal-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Send
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (currentView === 'settings') {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-gradient-to-r from-teal-700 to-emerald-700 text-white p-6">
          <div className="max-w-4xl mx-auto">
            <button 
              onClick={() => setCurrentView('home')}
              className="mb-4 text-teal-200 hover:text-white transition-colors"
            >
              ← Back
            </button>
            <h1 className="text-3xl font-bold">Settings</h1>
          </div>
        </div>

        <div className="max-w-4xl mx-auto p-6 space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200">
            <div className="p-4 border-b border-gray-200">
              <h3 className="font-bold text-gray-800">Connected Services</h3>
            </div>
            <div className="p-6">
              <div className="flex justify-between items-center">
                <div>
                  <div className="font-semibold text-gray-800">Strava</div>
                  <div className={`text-sm ${stravaConnected ? 'text-green-600' : 'text-gray-500'}`}>
                    {stravaConnected ? 'Connected' : 'Not Connected'}
                  </div>
                </div>
                {stravaConnected ? (
                  <button 
                    className="flex items-center text-red-600 hover:text-red-700 font-medium"
                  >
                    <LogOut size={18} className="mr-1" />
                    Disconnect
                  </button>
                ) : (
                  <button 
                    onClick={handleStravaConnect}
                    className="flex items-center text-orange-500 hover:text-orange-600 font-medium"
                  >
                    <svg className="w-4 h-4 mr-1" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M15.387 17.944l-2.089-4.116h-3.065L15.387 24l5.15-10.172h-3.066m-7.008-5.599l2.836 5.598h4.172L10.463 0l-7 13.828h4.169"/>
                    </svg>
                    Connect Strava
                  </button>
                )}
              </div>
            </div>
            <div className="p-6 border-t border-gray-200">
              <button 
                onClick={handleLogout}
                className="flex items-center text-red-600 hover:text-red-700 font-medium"
              >
                <LogOut size={18} className="mr-1" />
                Logout
              </button>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200">
            <div className="p-4 border-b border-gray-200">
              <h3 className="font-bold text-gray-800">About</h3>
            </div>
            <div className="p-6 space-y-2 text-sm text-gray-600">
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