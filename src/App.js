import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Activity, Heart, TrendingUp, MessageSquare, Settings, ChevronRight, Zap, LogOut, Loader } from 'lucide-react';

const API_BASE_URL = 'http://localhost:3001';
const STRAVA_CLIENT_ID = '180190'; // Replace with your Strava client ID
const STRAVA_REDIRECT_URI = 'http://localhost:3000';

const PainLocationSelector = ({ onSelectPain }) => {
  const [selectedParts, setSelectedParts] = useState([]);
  const [hoveredPart, setHoveredPart] = useState(null);

  const painPoints = {
    leftHip: { name: 'Left Hip Flexor', x: 155, y: 80, label: 'HIP / HIP FLEXOR' },
    leftITBand: { name: 'Left IT Band', x: 130, y: 200, label: 'IT BAND' },
    leftQuad: { name: 'Left Quadriceps', x: 160, y: 180, label: 'QUADRICEPS' },
    leftKneeFront: { name: 'Left Runners Knee', x: 155, y: 290, label: 'RUNNERS KNEE' },
    leftKneeInner: { name: 'Left Inner Knee', x: 175, y: 290, label: 'INNER KNEE' },
    leftShin: { name: 'Left Shin Splints', x: 155, y: 380, label: 'SHIN SPLINTS' },
    leftCalf: { name: 'Left Calf', x: 155, y: 420, label: 'CALF' },
    leftAnkle: { name: 'Left Ankle', x: 155, y: 510, label: 'ANKLE' },
    leftFoot: { name: 'Left Plantar Fascia', x: 155, y: 570, label: 'PLANTAR FASCIA' },
    rightGlute: { name: 'Right Glute', x: 395, y: 120, label: 'GLUTE' },
    rightHamstring: { name: 'Right Hamstring', x: 395, y: 220, label: 'HAMSTRING' },
    rightCalf: { name: 'Right Calf', x: 395, y: 380, label: 'CALF' },
    rightAchilles: { name: 'Right Achilles', x: 395, y: 500, label: 'ACHILLES' },
    rightFoot: { name: 'Right Foot', x: 395, y: 570, label: 'FOOT' },
  };

  const handlePartClick = (partKey) => {
    setSelectedParts([partKey]);
    
    const prompts = {
      leftHip: "I'm experiencing pain in my left hip flexor area. This hurts during running or when lifting my knee. What could be causing this hip pain and what exercises can help?",
      rightGlute: "I'm experiencing pain in my right glute. Weak glutes can cause various running issues. What exercises can strengthen this area and prevent injury?",
      leftQuad: "I'm experiencing pain in my left quadriceps muscle. Could this be a strain or overuse? How can I recover and strengthen this area?",
      rightHamstring: "I'm experiencing pain in my right hamstring. This could be a strain or tightness. What's the best way to treat and prevent hamstring injuries?",
      leftITBand: "I'm experiencing pain in my left IT band (outer thigh/knee). This is a sharp pain on the outside. What's causing this IT band syndrome and how can I treat it?",
      leftKneeFront: "I'm experiencing pain in the front of my left knee (patellofemoral area/runner's knee). This usually hurts during or after running. What could be causing this and how can I prevent it?",
      leftKneeInner: "I'm experiencing pain on the inner side of my left knee. Could this be an MCL issue or related to overpronation? What should I do?",
      leftShin: "I'm experiencing pain along my left shin bone. Could this be medial tibial stress syndrome (shin splints)? What should I do to recover and prevent this?",
      leftCalf: "I'm experiencing pain in my left calf muscle. The pain is worse when running or in the morning. What's causing this and how can I treat it?",
      rightCalf: "I'm experiencing pain in my right calf muscle. The pain is worse when running or in the morning. What's causing this and how can I treat it?",
      rightAchilles: "I'm experiencing pain in my right Achilles tendon. This feels tight and painful especially in the morning. What's causing this and how can I treat it?",
      leftAnkle: "I'm experiencing pain in my left ankle. Could this be related to ankle instability or tendonitis? What exercises can help?",
      leftFoot: "I'm experiencing pain in my left foot (possibly plantar fasciitis). The pain is worst in the morning or after running. What's causing this and how do I fix it?",
      rightFoot: "I'm experiencing pain in my right foot (possibly plantar fasciitis). The pain is worst in the morning or after running. What's causing this and how do I fix it?",
    };

    onSelectPain(prompts[partKey] || `I'm experiencing pain in my ${painPoints[partKey].name.toLowerCase()}. What could be causing this and how can I fix it?`);
  };

  return (
    <div className="flex flex-col items-center">
      <div className="relative bg-white rounded-2xl shadow-lg border-2 border-gray-200 p-6" style={{ width: '700px', height: '680px' }}>
        
        <div className="text-center mb-4">
          <h3 className="text-xl font-bold text-gray-800">Running Injury Pain Locations</h3>
          <p className="text-xs text-gray-500 mt-1">Click on any painful area • Front & Back View</p>
        </div>

        <div className="relative" style={{ width: '650px', height: '600px' }}>
          <svg width="650" height="600" className="absolute top-0 left-0">
            <defs>
              <linearGradient id="muscleShading" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#ffd1ba" stopOpacity="0.6"/>
                <stop offset="100%" stopColor="#ffb89d" stopOpacity="0.8"/>
              </linearGradient>
            </defs>
            
            <g opacity="0.85">
              <ellipse cx="165" cy="85" rx="40" ry="30" fill="#ffd1ba" stroke="#d4956d" strokeWidth="2"/>
              <path d="M 135 120 Q 130 180, 140 280 L 190 280 Q 200 180, 195 120 Z" 
                    fill="url(#muscleShading)" stroke="#d4956d" strokeWidth="2"/>
              <line x1="155" y1="130" x2="150" y2="270" stroke="#d4956d" strokeWidth="1" opacity="0.3"/>
              <line x1="165" y1="130" x2="165" y2="270" stroke="#d4956d" strokeWidth="1" opacity="0.3"/>
              <line x1="175" y1="130" x2="180" y2="270" stroke="#d4956d" strokeWidth="1" opacity="0.3"/>
              <path d="M 125 140 L 120 285" stroke="#e63946" strokeWidth="6" strokeDasharray="12,6" opacity="0.6"/>
              <ellipse cx="165" cy="295" rx="30" ry="28" fill="#ffe5d9" stroke="#d4956d" strokeWidth="2.5"/>
              <circle cx="165" cy="295" r="12" fill="#ffcdb2" stroke="#d4956d" strokeWidth="2"/>
              <path d="M 145 320 L 145 505 Q 145 510, 150 510 L 180 510 Q 185 510, 185 505 L 185 320 Z" 
                    fill="#fff4e6" stroke="#d4956d" strokeWidth="2"/>
              <line x1="162" y1="330" x2="162" y2="500" stroke="#c9a882" strokeWidth="2" opacity="0.4"/>
              <ellipse cx="168" cy="410" rx="25" ry="80" fill="#ffd1ba" opacity="0.5" stroke="#d4956d" strokeWidth="1.5"/>
              <ellipse cx="165" cy="520" rx="24" ry="22" fill="#ffe5d9" stroke="#d4956d" strokeWidth="2"/>
              <ellipse cx="165" cy="575" rx="32" ry="22" fill="#ffcdb2" stroke="#d4956d" strokeWidth="2"/>
              <path d="M 140 580 Q 165 590, 190 580" stroke="#b08968" strokeWidth="2" fill="none"/>
              <path d="M 148 575 L 148 582 M 165 575 L 165 585 M 182 575 L 182 582" stroke="#b08968" strokeWidth="1" opacity="0.4"/>
            </g>

            <g opacity="0.85">
              <ellipse cx="395" cy="115" rx="45" ry="35" fill="#ffd1ba" stroke="#d4956d" strokeWidth="2"/>
              <path d="M 370 100 Q 395 130, 420 100" stroke="#d4956d" strokeWidth="1.5" opacity="0.3" fill="none"/>
              <path d="M 370 145 Q 365 220, 375 315 L 415 315 Q 425 220, 420 145 Z" 
                    fill="url(#muscleShading)" stroke="#d4956d" strokeWidth="2"/>
              <line x1="385" y1="155" x2="380" y2="305" stroke="#d4956d" strokeWidth="1" opacity="0.3"/>
              <line x1="395" y1="155" x2="395" y2="305" stroke="#d4956d" strokeWidth="1" opacity="0.3"/>
              <line x1="405" y1="155" x2="410" y2="305" stroke="#d4956d" strokeWidth="1" opacity="0.3"/>
              <ellipse cx="395" cy="315" rx="28" ry="25" fill="#ffe5d9" stroke="#d4956d" strokeWidth="2"/>
              <ellipse cx="395" cy="410" rx="35" ry="90" fill="#ffd1ba" stroke="#d4956d" strokeWidth="2"/>
              <path d="M 375 360 Q 395 450, 415 360" stroke="#d4956d" strokeWidth="1.5" opacity="0.3" fill="none"/>
              <ellipse cx="392" cy="410" rx="20" ry="75" fill="#ffb89d" opacity="0.4"/>
              <path d="M 395 495 L 395 515" stroke="#e63946" strokeWidth="6" opacity="0.8"/>
              <line x1="390" y1="500" x2="390" y2="512" stroke="#c9184a" strokeWidth="3" opacity="0.5"/>
              <line x1="400" y1="500" x2="400" y2="512" stroke="#c9184a" strokeWidth="3" opacity="0.5"/>
              <ellipse cx="395" cy="525" rx="24" ry="20" fill="#ffe5d9" stroke="#d4956d" strokeWidth="2"/>
              <path d="M 370 560 Q 395 550, 420 560 L 420 585 Q 395 595, 370 585 Z" 
                    fill="#ffcdb2" stroke="#d4956d" strokeWidth="2"/>
            </g>

            <g fontSize="13" fontFamily="Arial, sans-serif" fontWeight="700">
              <text x="165" y="30" fill="#1f2937" textAnchor="middle">FRONT VIEW</text>
              <text x="395" y="30" fill="#1f2937" textAnchor="middle">BACK VIEW</text>
            </g>
          </svg>

          {Object.entries(painPoints).map(([key, point]) => (
            <button
              key={key}
              onClick={() => handlePartClick(key)}
              onMouseEnter={() => setHoveredPart(key)}
              onMouseLeave={() => setHoveredPart(null)}
              className={`absolute rounded-full transition-all ${
                selectedParts.includes(key)
                  ? 'bg-red-600 border-4 border-red-800 shadow-lg shadow-red-500/50 scale-110'
                  : hoveredPart === key
                  ? 'bg-red-400 border-3 border-red-600 shadow-md scale-105'
                  : 'bg-white/90 border-3 border-red-500/60 hover:bg-red-300 hover:border-red-600 hover:shadow-md hover:scale-105'
              }`}
              style={{
                left: `${point.x - 16}px`,
                top: `${point.y - 16}px`,
                width: '32px',
                height: '32px',
                zIndex: 30,
              }}
              title={point.label}
            >
              <span className={`text-sm font-bold ${selectedParts.includes(key) ? 'text-white' : 'text-red-700'}`}>
                {selectedParts.includes(key) ? '✓' : '+'}
              </span>
            </button>
          ))}
        </div>
      </div>

      {hoveredPart && (
        <div className="mt-4 px-5 py-3 bg-gray-900 text-white text-sm rounded-xl shadow-xl max-w-sm text-center font-semibold">
          {painPoints[hoveredPart].label}
        </div>
      )}
      
      {selectedParts.length > 0 && (
        <div className="mt-4 text-sm text-red-900 bg-red-100 px-5 py-3 rounded-xl border-2 border-red-400 shadow-md font-medium">
          <span className="text-red-600 text-lg">✓</span> <strong>Selected:</strong> {selectedParts.map(p => painPoints[p].label).join(', ')}
        </div>
      )}

      <div className="mt-4 flex items-center justify-center gap-6 text-xs text-gray-600">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-red-600 rounded-full"></div>
          <span>Most Common</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
          <span>Common</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
          <span>Occasional</span>
        </div>
      </div>
    </div>
  );
};

const SpeedsterWebApp = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentView, setCurrentView] = useState('home');
  const [runs, setRuns] = useState([]);
  const [selectedRun, setSelectedRun] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [analysisLoading, setAnalysisLoading] = useState(false);

  const mockRuns = [
    {
      id: 1,
      date: new Date('2025-10-05T07:30:00'),
      name: 'Morning Run',
      distance: 8200,
      duration: 2535,
      pace: 5.15,
      avgHR: 165,
      cadence: 172,
      elevation: 45,
      analyzed: true,
      analysis: {
        summary: "Great run! Your pace was consistent and heart rate stayed in zone 3-4, perfect for building aerobic base. You maintained good form throughout.",
        insights: [
          {
            title: "Cadence Improvement",
            detail: "Your cadence of 172 spm is good. Aim for 175-180 for optimal efficiency and reduced impact on joints.",
            type: "tip"
          },
          {
            title: "Heart Rate Management",
            detail: "Average HR of 165 bpm suggests you were working at moderate-high intensity. Good for tempo work.",
            type: "positive"
          },
          {
            title: "Training Load",
            detail: "You've run 23.7 km this week. Consider a recovery run next to prevent overtraining.",
            type: "warning"
          }
        ],
        recommendations: [
          "Focus on 5-10 min dynamic warm-up before next run",
          "Post-run calf and hip flexor stretches recommended",
          "Monitor for any knee or shin discomfort over next 24 hours"
        ]
      }
    },
    {
      id: 2,
      date: new Date('2025-10-03T06:45:00'),
      name: 'Easy Recovery',
      distance: 5500,
      duration: 1710,
      pace: 5.18,
      avgHR: 162,
      cadence: 175,
      elevation: 32,
      analyzed: true
    },
    {
      id: 3,
      date: new Date('2025-10-01T07:00:00'),
      name: 'Long Run',
      distance: 10000,
      duration: 3140,
      pace: 5.23,
      avgHR: 168,
      cadence: 170,
      elevation: 68,
      analyzed: false
    }
  ];

  const [isProcessingAuth, setIsProcessingAuth] = useState(false);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const code = urlParams.get('code');
    
    if (code && !isProcessingAuth) {
      setIsProcessingAuth(true); // Prevent duplicate calls
      handleOAuthCallback(code);
    }
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('strava_token');
    if (token) {
      setIsAuthenticated(true);
      loadRuns();
    } else {
      // Check for OAuth callback code
      const urlParams = new URLSearchParams(window.location.search);
      const code = urlParams.get('code');
      if (code) {
        handleOAuthCallback(code);
      }
    }
  }, []);

  const handleStravaAuth = () => {
    const authUrl = `https://www.strava.com/oauth/authorize?client_id=${STRAVA_CLIENT_ID}&redirect_uri=${STRAVA_REDIRECT_URI}&response_type=code&scope=read,activity:read_all`;
    window.location.href = authUrl;
  };

  const handleOAuthCallback = async (code) => {
    try {
      setIsLoading(true);
      const response = await axios.post(`${API_BASE_URL}/api/auth/strava`, { code });
      const { access_token, refresh_token } = response.data;
      
      localStorage.setItem('strava_token', access_token);
      localStorage.setItem('strava_refresh_token', refresh_token);
      
      // Remove code from URL
      window.history.replaceState({}, document.title, window.location.pathname);
      
      setIsAuthenticated(true);
      loadRuns();
    } catch (error) {
      console.error('OAuth callback error:', error);
      alert('Failed to connect with Strava. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const loadRuns = async () => {
    try {
      const token = localStorage.getItem('strava_token');
      if (!token) return;

      const response = await axios.get(`${API_BASE_URL}/api/strava/activities`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const mappedRuns = response.data.map(activity => ({
        id: activity.id,
        date: new Date(activity.start_date),
        name: activity.name,
        distance: activity.distance, // meters
        duration: activity.moving_time, // seconds
        pace: (activity.moving_time / 60) / (activity.distance / 1000), // min/km
        avgHR: activity.average_heartrate,
        cadence: activity.average_cadence * 2, // convert to steps per minute
        elevation: activity.total_elevation_gain,
        analyzed: false
      }));

      setRuns(mappedRuns);
    } catch (error) {
      console.error('Failed to load runs:', error);
      alert('Failed to load your activities. Please try again later.');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('strava_token');
    localStorage.removeItem('strava_refresh_token');
    setIsAuthenticated(false);
    setRuns([]);
    setSelectedRun(null);
    setChatMessages([]);
    setCurrentView('home');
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

  const handleSendMessage = async () => {
    if (!chatInput.trim()) return;
    
    const userMessage = { type: 'user', text: chatInput };
    setChatMessages([...chatMessages, userMessage]);
    setChatInput('');
    setAnalysisLoading(true);

    try {
      const response = await axios.post(`${API_BASE_URL}/api/chat`, {
        question: chatInput,
        runData: selectedRun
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
        const response = await axios.post(`${API_BASE_URL}/api/analyze-run`, { runData: run });
        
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

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-teal-900 via-teal-800 to-emerald-900 flex items-center justify-center p-4">
        <div className="max-w-4xl w-full">
          <div className="text-center mb-12">
            <div className="w-24 h-24 mx-auto mb-6 bg-teal-400 rounded-3xl flex items-center justify-center">
              <Zap size={48} className="text-teal-900" />
            </div>
            <h1 className="text-5xl font-bold text-white mb-3">Speedster</h1>
            <p className="text-teal-200 text-xl">Your AI Running Coach</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-6 mb-12">
            <div className="bg-white/10 backdrop-blur-sm p-6 rounded-2xl border border-white/20">
              <Activity className="text-teal-300 mb-4" size={36} />
              <h3 className="text-xl font-semibold text-white mb-2">Automatic Analysis</h3>
              <p className="text-teal-200">Get instant AI insights after every run from Strava</p>
            </div>
            
            <div className="bg-white/10 backdrop-blur-sm p-6 rounded-2xl border border-white/20">
              <Heart className="text-teal-300 mb-4" size={36} />
              <h3 className="text-xl font-semibold text-white mb-2">Injury Prevention</h3>
              <p className="text-teal-200">Track patterns and get personalized advice to stay healthy</p>
            </div>
            
            <div className="bg-white/10 backdrop-blur-sm p-6 rounded-2xl border border-white/20">
              <TrendingUp className="text-teal-300 mb-4" size={36} />
              <h3 className="text-xl font-semibold text-white mb-2">Performance Tracking</h3>
              <p className="text-teal-200">Monitor progress and optimize your training</p>
            </div>
          </div>

          <button 
            onClick={handleStravaAuth}
            disabled={isLoading}
            className="w-full max-w-md mx-auto block bg-white text-teal-900 py-4 px-6 rounded-xl font-bold text-lg hover:bg-teal-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <span className="flex items-center justify-center">
                <Loader className="animate-spin mr-2" size={20} />
                Connecting...
              </span>
            ) : (
              'Connect with Strava'
            )}
          </button>
          
          <p className="text-center text-teal-300 text-sm mt-6">
            Free to use • Your data stays private • Cancel anytime
          </p>
        </div>
      </div>
    );
  }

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

            {/* Collapsible Pain Selector */}
            <details className="mb-6 bg-white rounded-lg border border-teal-200">
              <summary className="cursor-pointer p-4 font-semibold text-gray-700 hover:bg-teal-50 rounded-lg">
                📍 Select Pain Location (Optional)
              </summary>
              <div className="p-4 border-t border-teal-200">
                <PainLocationSelector 
                  onSelectPain={(prompt) => {
                    setChatInput(prompt);
                  }}
                />
              </div>
            </details>
            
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
                  <div className="text-sm text-green-600">Connected</div>
                </div>
                <button 
                  onClick={handleLogout}
                  className="flex items-center text-red-600 hover:text-red-700 font-medium"
                >
                  <LogOut size={18} className="mr-1" />
                  Disconnect
                </button>
              </div>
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

export default SpeedsterWebApp;