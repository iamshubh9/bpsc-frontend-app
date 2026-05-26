// bpsc-frontend-app/src/App.js
import React, { useState } from 'react';
import TestPage from './TestPage';
import ResultsPage from './ResultsPage';
import Login from './Login';
import Register from './Register';
import Dashboard from './Dashboard';
import TestReviewPage from './TestReviewPage';
import PerformanceAnalyticsPage from './PerformanceAnalyticsPage';
import DailyChallengePage from './DailyChallengePage';
import LeaderboardPage from './LeaderboardPage';
import MockExamPage from './MockExamPage';
import Chatbot from './Chatbot';
import { AuthProvider, useAuth } from './AuthContext';
import './index.css';

const App = () => {
  return (
    <AuthProvider>
      <MainAppContent />
    </AuthProvider>
  );
};

const MainAppContent = () => {
  const { currentUser, loading, logout } = useAuth();
  const [currentView, setCurrentView] = useState('dashboard');
  const [testConfig, setTestConfig] = useState({
    subject: "Overall Exam",
    difficulty: "mixed",
    count: 50,
    isTimed: false,
    duration: 0,
    subTopic: ''
  });
  const [testResult, setTestResult] = useState(null);
  const [reviewData, setReviewData] = useState(null);
  const [showRegister, setShowRegister] = useState(false);
  const isTestActive = currentView === 'test' || currentView === 'dailyChallenge' || currentView === 'mockExam';

  const renderAuthenticatedContent = () => {
    switch (currentView) {
      case 'dashboard':
        return (
          <Dashboard
            onTakeTest={(subject, difficulty, count, isTimed, duration, subTopic) => {
              setTestConfig({ subject, difficulty, count, isTimed, duration, subTopic });
              setCurrentView('test');
            }}
            onViewScores={() => setCurrentView('results')}
            onViewPerformance={() => setCurrentView('analytics')}
            onStartDailyChallenge={() => setCurrentView('dailyChallenge')}
            onViewLeaderboard={() => setCurrentView('leaderboard')}
            onStartMockExam={() => setCurrentView('mockExam')}
          />
        );
      case 'test':
        return (
          <TestPage
            subject={testConfig.subject}
            difficulty={testConfig.difficulty}
            count={testConfig.count}
            isTimed={testConfig.isTimed}
            duration={testConfig.duration}
            subTopic={testConfig.subTopic}
            onTestSubmit={(result) => {
              setTestResult(result);
              setCurrentView('results');
            }}
            userId={currentUser.userId}
          />
        );
      case 'results':
        return (
          <ResultsPage
            testResult={testResult}
            userId={currentUser.userId}
            onRetakeTest={() => {
              setTestResult(null);
              setCurrentView('dashboard');
            }}
            onReviewTest={(dataToReview) => {
              setReviewData(dataToReview);
              setCurrentView('review');
            }}
          />
        );
      case 'review':
        return (
          <TestReviewPage
            reviewData={reviewData}
            onBackToResults={() => setCurrentView('results')}
            onBackToDashboard={() => setCurrentView('dashboard')}
          />
        );
      case 'analytics':
        return (
          <PerformanceAnalyticsPage
            userId={currentUser.userId}
            onBackToDashboard={() => setCurrentView('dashboard')}
          />
        );
      case 'dailyChallenge':
        return (
          <DailyChallengePage
            userId={currentUser.userId}
            userName={currentUser.name || currentUser.email}
            onChallengeSubmitted={(result) => {
              setTestResult(result);
              setCurrentView('results');
            }}
            onBackToDashboard={() => setCurrentView('dashboard')}
          />
        );
      case 'leaderboard':
        return (
          <LeaderboardPage
            onBackToDashboard={() => setCurrentView('dashboard')}
          />
        );
      case 'mockExam':
        return (
          <MockExamPage
            userId={currentUser.userId}
            onExamSubmitted={(result) => {
              setTestResult(result);
              setCurrentView('results');
            }}
            onBackToDashboard={() => setCurrentView('dashboard')}
          />
        );
      default:
        return <div className="page-not-found">Page Not Found</div>;
    }
  };

  return (
    <div className="app-container">
      <div className="header-container">
        <h1 className="app-title">Prep X</h1>
        {currentUser && (
          <div className="header-actions">
            {currentView !== 'dashboard' && (
              <button onClick={() => setCurrentView('dashboard')} className="back-to-dashboard-button">
                Back to Dashboard
              </button>
            )}
            <div className="user-info">
              <span className="welcome-message">Welcome, {currentUser.name || currentUser.email}!</span>
              <button onClick={logout} className="logout-button">
                Logout
              </button>
            </div>
          </div>
        )}
      </div>
      {renderAuthenticatedContent()}
      {currentUser && (
        <Chatbot userId={currentUser.userId} isTestActive={isTestActive} />
      )}
    </div>
  );
};

export default App;
