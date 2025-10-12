# 🏃‍♂️ Speedster Web

A modern React application that helps runners analyze their performance using AI. Connect with Strava to get insights, prevent injuries, and improve your running.

## ✨ Features

### 🔄 Strava Integration
- OAuth2 authentication with Strava
- Automatic run activity syncing
- Real-time data updates

### 🤖 AI-Powered Analysis
- Detailed run insights and patterns
- Performance recommendations
- Training load monitoring
- Personalized improvement tips

### 🩺 Injury Prevention
- Interactive body pain map
- Customized recovery advice
- Early warning detection
- Exercise recommendations

### 💬 AI Chat Interface
- Natural language interaction
- Run-specific questions and answers
- Training plan suggestions
- Form improvement tips

## 🛠️ Tech Stack

- **React** - Frontend framework
- **Tailwind CSS** - Styling and UI components
- **Axios** - API requests
- **Lucide React** - Beautiful icons
- **localStorage** - Token and data persistence

## 🚀 Getting Started

### Prerequisites

- Node.js 16+
- npm or yarn
- Strava API credentials
- Backend API running ([speedster-backend](https://github.com/saiachyuth5/speedster-backend))

### Installation

1. Clone the repository:
```bash
git clone https://github.com/saiachyuth5/speedster-web.git
cd speedster-web
```

2. Install dependencies:
```bash
npm install
```

3. Create a .env file:
```env
REACT_APP_STRAVA_CLIENT_ID=your_strava_client_id
REACT_APP_API_URL=http://localhost:3001
```

4. Start the development server:
```bash
npm start
```

The app will be available at http://localhost:3000

## 📁 Project Structure

```
speedster-web/
├── public/                # Static files
├── src/                  # Source code
│   ├── App.js           # Main application component
│   ├── index.js         # Entry point
│   └── index.css        # Global styles
├── .env                 # Environment variables
├── package.json         # Dependencies and scripts
├── postcss.config.js    # PostCSS configuration
└── tailwind.config.js   # Tailwind CSS configuration
```

## 🎨 UI Components

### Header & Navigation
- Responsive design
- User authentication status
- Settings access

### Run List View
- Weekly distance summary
- Run cards with key metrics
- Analysis status indicators

### Run Detail View
- Comprehensive metrics display
- AI analysis results
- Chat interface
- Pain point selector

### Settings Page
- Strava connection management
- App information
- User preferences

## 🔒 Authentication Flow

1. User clicks "Connect with Strava"
2. Redirected to Strava OAuth page
3. After approval, redirected back with auth code
4. Backend exchanges code for access token
5. Token stored in localStorage
6. App starts fetching run data

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Strava API for activity data
- OpenAI for run analysis
- Tailwind CSS for styling
- React community for inspiration

---
Made with ❤️ for runners
