// bpsc-frontend-app/src/Dashboard.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Dashboard.css'; // Import CSS specific to the Dashboard
import { useAuth } from './AuthContext'; // Import useAuth to get userId

// Define the list of subjects available for the test (replicated from TestPage for display)
const subjects = [
  "Overall Exam",
  "General Science",
  "History",
  "Geography",
  "Indian Polity",
  "Economy",
  "Current Affairs",
  "General Mental Ability"
];

// Define the list of difficulty levels (replicated from TestPage for display)
const difficulties = [
  { value: "mixed", label: "Mixed" },
  { value: "easy", label: "Easy" },
  { value: "medium", label: "Medium" },
  { value: "hard", label: "Hard" }
];

// Define the specific number of questions options
const questionCounts = [10, 20, 30, 50];

// Define timer durations in minutes
const timerDurations = [15, 30, 45, 60];

//const CHALLENGE_ATTEMPT_API_URL = 'http://localhost:8081/api/challenge/attempted'; // API to check daily attempt
const CHALLENGE_ATTEMPT_API_URL = 'https://prep-x-backend-8298402392.us-central1.run.app/api/challenge/attempted'; // API to check daily attempt
//const MOCK_EXAM_STATUS_API_URL = 'http://localhost:8081/api/mock-exam/status'; // NEW: API for mock exam status
const MOCK_EXAM_STATUS_API_URL = 'https://prep-x-backend-8298402392.us-central1.run.app/api/mock-exam/status'; // NEW: API for mock exam status

// Dashboard component receives callback props to navigate to other pages
const Dashboard = ({ onTakeTest, onViewScores, onViewPerformance, onStartDailyChallenge, onViewLeaderboard, onStartMockExam }) => {
  const { currentUser } = useAuth();
  const userId = currentUser?.userId;

  // State for selected test configuration on the dashboard
  const [selectedSubject, setSelectedSubject] = useState("Overall Exam");
  const [selectedDifficulty, setSelectedDifficulty] = useState("mixed");
  const [numberOfQuestions, setNumberOfQuestions] = useState(questionCounts[0]);
  const [isTimed, setIsTimed] = useState(false);
  const [selectedDuration, setSelectedDuration] = useState(timerDurations[0]);
  const [subTopic, setSubTopic] = useState('');

  // NEW: State for daily challenge attempt status
  const [hasAttemptedDailyChallenge, setHasAttemptedDailyChallenge] = useState(false);
  const [checkingDailyAttempt, setCheckingDailyAttempt] = useState(true);
  const [dailyChallengeError, setDailyChallengeError] = useState(null);

  const [mockExamStatus, setMockExamStatus] = useState(null); // NEW: State for mock exam status
  const [mockExamTimer, setMockExamTimer] = useState(0); // NEW: State for countdown timer

  // Function to fetch daily challenge attempt status
  const checkDailyChallengeAttempt = async () => {
    if (!userId) return;
    setCheckingDailyAttempt(true);
    setDailyChallengeError(null);
    try {
      const response = await axios.get(`${CHALLENGE_ATTEMPT_API_URL}/${userId}`);
      setHasAttemptedDailyChallenge(response.data);
    } catch (error) {
      console.error("Error checking daily challenge attempt:", error);
      setDailyChallengeError("Failed to check daily challenge status.");
      setHasAttemptedDailyChallenge(false);
    } finally {
      setCheckingDailyAttempt(false);
    }
  };

  // Function to fetch mock exam status
  const fetchMockExamStatus = async () => {
    try {
      const response = await axios.get(MOCK_EXAM_STATUS_API_URL);
      setMockExamStatus(response.data);
    } catch (error) {
      console.error("Error fetching mock exam status:", error);
      setMockExamStatus({ isAvailable: false, lastGeneratedAt: new Date() });
    }
  };

  useEffect(() => {
    checkDailyChallengeAttempt();
    fetchMockExamStatus();
  }, [userId]);

  useEffect(() => {
    if (mockExamStatus && !mockExamStatus.isAvailable) {
      const interval = setInterval(() => {
        //const lastGeneratedDate = new Date(mockExamStatus.lastGeneratedAt);
		let lastGeneratedDate = mockExamStatus.lastGeneratedAt 
		? new Date(mockExamStatus.lastGeneratedAt)
		: new Date();
        const nextMidnight = new Date(lastGeneratedDate);
        nextMidnight.setDate(lastGeneratedDate.getDate() + 1);
        nextMidnight.setHours(0, 0, 0, 0);

        const now = new Date();
        const timeRemaining = Math.max(0, Math.floor((nextMidnight.getTime() - now.getTime()) / 1000));
        setMockExamTimer(timeRemaining);

        if (timeRemaining === 0) {
          fetchMockExamStatus(); // Re-fetch status when timer expires
        }
      }, 1000);

      return () => clearInterval(interval);
    }
  }, [mockExamStatus]);

  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const handleStartCustomTestClick = () => {
    onTakeTest(selectedSubject, selectedDifficulty, numberOfQuestions, isTimed, selectedDuration, subTopic);
  };

  const isMockExamButtonDisabled = mockExamStatus ? !mockExamStatus.isAvailable : true;

  return (
    <div className="dashboard-container">
      <div className="dashboard-card">
        <h2 className="dashboard-title">Welcome to Your Prep X Dashboard!</h2>
        <p className="dashboard-subtitle">Your personalized preparation starts here.</p>

        <div className="top-dashboard-nav">
          <button onClick={onViewPerformance} className="dashboard-nav-button primary-nav">
            <i className="fas fa-chart-line icon-left"></i> View My Performance
          </button>
          <button onClick={onViewScores} className="dashboard-nav-button secondary-nav">
            <i className="fas fa-history icon-left"></i> Review Previous Tests
          </button>
          <button
            onClick={onStartDailyChallenge}
            className="dashboard-nav-button daily-challenge-button"
            disabled={checkingDailyAttempt || hasAttemptedDailyChallenge}
          >
            {checkingDailyAttempt ? 'Checking Challenge...' : hasAttemptedDailyChallenge ? 'Daily Challenge (Completed)' : (
              <>
                <i className="fas fa-calendar-alt icon-left"></i> Daily Challenge
              </>
            )}
          </button>
          <button onClick={onViewLeaderboard} className="dashboard-nav-button leaderboard-button">
            <i className="fas fa-trophy icon-left"></i> View Leaderboard
          </button>
        </div>

        {/* NEW: Prominent "Take Mock Exam" Section */}
        <div className="dashboard-section mock-exam-section">
          <h3>Simulate the Real Exam</h3>
          <p className="section-description">Take a full-length, timed BPSC Prelims mock exam.</p>
          <div className="mock-exam-status-display">
            {mockExamStatus && mockExamStatus.isAvailable ? (
              <span className="exam-status ready">Exam is Ready!</span>
            ) : (
              <span className="exam-status countdown">Next Exam in {formatTime(mockExamTimer)}</span>
            )}
          </div>
          <button
            onClick={onStartMockExam}
            className="dashboard-button mock-exam-button"
            disabled={isMockExamButtonDisabled}
          >
            <i className="fas fa-scroll icon-left"></i> Take BPSC Prelims Exam
          </button>
        </div>
        
        {/* Prominent "Start Your Prep" Section */}
        <div className="dashboard-section start-prep-section">
          <h3>Your Next Practice Test</h3>
          <p className="section-description">Configure your test below and hit 'Start Test' to begin your prep!</p>
          <div className="test-config-options">
            <div className="form-group">
              <label htmlFor="subject-select">Subject:</label>
              <select
                id="subject-select"
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="config-select"
              >
                {subjects.map(subject => (
                  <option key={subject} value={subject}>{subject}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="difficulty-select">Difficulty:</label>
              <select
                id="difficulty-select"
                value={selectedDifficulty}
                onChange={(e) => setSelectedDifficulty(e.target.value)}
                className="config-select"
              >
                {difficulties.map(diff => (
                  <option key={diff.value} value={diff.value}>{diff.label}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="num-questions">Number of Questions:</label>
              <select
                id="num-questions"
                value={numberOfQuestions}
                onChange={(e) => setNumberOfQuestions(parseInt(e.target.value))}
                className="config-select"
              >
                {questionCounts.map(count => (
                  <option key={count} value={count}>{count}</option>
                ))}
              </select>
            </div>
            {/* Timed Test Option */}
            <div className="form-group checkbox-group">
              <input
                type="checkbox"
                id="is-timed"
                checked={isTimed}
                onChange={(e) => setIsTimed(e.target.checked)}
                className="config-checkbox"
              />
              <label htmlFor="is-timed">Timed Test</label>
            </div>
            {/* Duration selection, visible only if isTimed is checked */}
            {isTimed && (
              <div className="form-group">
                <label htmlFor="duration-select">Duration (minutes):</label>
                <select
                  id="duration-select"
                  value={selectedDuration}
                  onChange={(e) => setSelectedDuration(parseInt(e.target.value))}
                  className="config-select"
                >
                  {timerDurations.map(duration => (
                    <option key={duration} value={duration}>{duration} minutes</option>
                  ))}
                </select>
              </div>
            )}
            {/* Sub-Topic Input Field */}
            <div className="form-group full-width-group">
              <label htmlFor="sub-topic">Enter Sub-Topic (Not Mandatory):</label>
              <input
                type="text"
                id="sub-topic"
                value={subTopic}
                onChange={(e) => setSubTopic(e.target.value)}
                placeholder="e.g., Mauryan Empire, Rivers of Bihar"
                className="config-input"
              />
            </div>
          </div>
          <button onClick={handleStartCustomTestClick} className="dashboard-button primary-button large-start-button">
            Start Test
          </button>
        </div>

        {/* Encouragement/Dynamism Section */}
        <div className="dashboard-section encouragement-section">
          <p className="encouragement-text">
            "The only way to do great work is to love what you do." - Steve Jobs
          </p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
