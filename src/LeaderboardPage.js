// bpsc-frontend-app/src/LeaderboardPage.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './LeaderboardPage.css'; // NEW: Import dedicated CSS
import './index.css'; // Global styles

//const LEADERBOARD_API_URL = 'http://localhost:8081/api/challenge/leaderboard';
const LEADERBOARD_API_URL = 'https://prep-x-backend-8298402392.us-central1.run.app/api/challenge/leaderboard';

const LeaderboardPage = ({ onBackToDashboard }) => {
  const [leaderboardData, setLeaderboardData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchLeaderboard = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get(LEADERBOARD_API_URL);
      setLeaderboardData(response.data);
    } catch (err) {
      console.error("Error fetching leaderboard:", err);
      setError(err.response?.data || "Failed to load leaderboard. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  return (
    <div className="leaderboard-page-container">
      <div className="leaderboard-header">
        <button onClick={onBackToDashboard} className="back-button">Back to Dashboard</button>
        <h2 className="leaderboard-title">Daily Challenge Leaderboard</h2>
      </div>

      {loading ? (
        <p className="leaderboard-loading">Loading leaderboard data...</p>
      ) : error ? (
        <p className="leaderboard-error">{error}</p>
      ) : leaderboardData.length > 0 ? (
        <div className="leaderboard-content">
          <div className="leaderboard-table-header">
            <span className="rank-col">Rank</span>
            <span className="name-col">User</span>
            <span className="score-col">Score</span>
            <span className="date-col">Date</span>
          </div>
          <ul className="leaderboard-list">
            {leaderboardData.map((entry, index) => (
              <li key={entry.id} className="leaderboard-list-item">
                <span className="rank-col">{index + 1}</span>
                <span className="name-col">{entry.userName}</span>
                <span className="score-col">{entry.score}/{entry.totalQuestions}</span>
                <span className="date-col">{new Date(entry.challengeDate).toLocaleDateString()}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="leaderboard-no-data">No results yet. Be the first to complete today's challenge!</p>
      )}
    </div>
  );
};

export default LeaderboardPage;
