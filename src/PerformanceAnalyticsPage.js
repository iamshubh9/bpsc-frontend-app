// bpsc-frontend-app/src/PerformanceAnalyticsPage.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './PerformanceAnalyticsPage.css'; // NEW: Import dedicated CSS
import './index.css'; // Global styles

//const ANALYTICS_API_URL = 'http://localhost:8081/api/scores/analytics';
const ANALYTICS_API_URL = 'https://prep-x-backend-8298402392.us-central1.run.app/api/scores/analytics';

const PerformanceAnalyticsPage = ({ userId, onBackToDashboard }) => {
  const [analytics, setAnalytics] = useState(null);
  const [loadingAnalytics, setLoadingAnalytics] = useState(true);
  const [analyticsError, setAnalyticsError] = useState(null);

  const fetchPerformanceAnalytics = async () => {
    if (!userId) {
      setAnalyticsError("User ID not available for analytics.");
      setLoadingAnalytics(false);
      return;
    }
    setLoadingAnalytics(true);
    setAnalyticsError(null);
    try {
      const response = await axios.get(`${ANALYTICS_API_URL}/${userId}`);
      setAnalytics(response.data);
    } catch (error) {
      console.error("Error fetching analytics:", error);
      setAnalyticsError("Failed to load performance analytics. Please try again later.");
    } finally {
      setLoadingAnalytics(false);
    }
  };

  useEffect(() => {
    fetchPerformanceAnalytics();
  }, [userId]);

  return (
    <div className="performance-analytics-page-container">
      <div className="performance-analytics-header">
        <button onClick={onBackToDashboard} className="back-button">Back to Dashboard</button>
        <h2 className="performance-analytics-title">Your Performance Analytics</h2>
      </div>

      {loadingAnalytics ? (
        <p className="analytics-loading">Loading performance data...</p>
      ) : analyticsError ? (
        <p className="analytics-error">{analyticsError}</p>
      ) : analytics && analytics.totalTestsTaken > 0 ? (
        <div className="analytics-content">
          <div className="analytics-summary-cards">
            <div className="analytics-card">
              <span className="analytics-label">Tests Taken</span>
              <span className="analytics-value">{analytics.totalTestsTaken}</span>
            </div>
            <div className="analytics-card">
              <span className="analytics-label">Overall Avg. Score</span>
              <span className="analytics-value">{analytics.overallAverageScore.toFixed(2)}%</span>
            </div>
            <div className="analytics-card">
              <span className="analytics-label">Highest Score</span>
              <span className="analytics-value">{analytics.highestScorePercentage.toFixed(2)}%</span>
              <span className="analytics-sub-label">({analytics.highestScoringSubject || 'N/A'})</span>
            </div>
          </div>

          {/* Accuracy by Subject */}
          {Object.keys(analytics.accuracyBySubject).length > 0 && (
            <div className="analytics-section">
              <h3>Accuracy by Subject</h3>
              <ul className="analytics-list">
                {Object.entries(analytics.accuracyBySubject).map(([subject, accuracy]) => (
                  <li key={subject} className="analytics-list-item">
                    <span>{subject}:</span>
                    <span className="analytics-value">{accuracy.toFixed(2)}%</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Accuracy by Difficulty */}
          {Object.keys(analytics.accuracyByDifficulty).length > 0 && (
            <div className="analytics-section">
              <h3>Accuracy by Difficulty</h3>
              <ul className="analytics-list">
                {Object.entries(analytics.accuracyByDifficulty).map(([difficulty, accuracy]) => (
                  <li key={difficulty} className="analytics-list-item">
                    <span>{difficulty}:</span>
                    <span className="analytics-value">{accuracy.toFixed(2)}%</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      ) : (
        <p className="analytics-no-data">Take a test to see your performance analytics!</p>
      )}
    </div>
  );
};

export default PerformanceAnalyticsPage;
