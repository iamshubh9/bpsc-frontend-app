// bpsc-frontend-app/src/ResultsPage.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './ResultsPage.css';
import './index.css';

// The ResultsPage functional component. It receives props from App.js.
const ResultsPage = ({ testResult, userId, onRetakeTest, onReviewTest }) => {
  const [pastScores, setPastScores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPastScores = async () => {
      setLoading(true);
      setError(null);
      try {
        //const response = await axios.get('http://localhost:8081/api/scores/${userId}');
        const response = await axios.get('https://prep-x-backend-8298402392.us-central1.run.app/api/scores/${userId}');
        const sortedScores = response.data.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
        setPastScores(sortedScores);
      } catch (err) {
        console.error("Failed to fetch past scores:", err);
        setError("Failed to load past scores. Please try again.");
        setPastScores([]);
      } finally {
        setLoading(false);
      }
    };
    fetchPastScores();
  }, [userId]);

  if (loading) {
    return (
      <div className="loading-container">
        <p className="loading-text">Loading Scores...</p>
      </div>
    );
  }

  return (
    <div className="results-page-container">
      <h2 className="results-title">Your Results</h2>

      {testResult && (
        <div className="current-test-result-card">
          <p className="current-score-text">
            Current Test Score: <span className="score-value">{testResult.score}/{testResult.totalQuestions}</span>
          </p>
          <p className="result-details">
            Subject: <span className="detail-value">{testResult.subject || 'N/A'}</span> |
            Difficulty: <span className="detail-value">{testResult.difficulty || 'N/A'}</span>
          </p>
          <p className="result-details">
            Submitted on: {new Date(testResult.timestamp).toLocaleString()}
          </p>
          {testResult.questionsAttempted && testResult.questionsAttempted.length > 0 && (
            <button
              onClick={() => onReviewTest(testResult)}
              className="review-test-button"
            >
              Review Current Test
            </button>
          )}
        </div>
      )}

      {error && (
        <div className="error-message-card">
          <p className="error-text">{error}</p>
        </div>
      )}

      <div className="past-scores-header">
        <h3 className="past-scores-title">Past Scores</h3>
        <div className="results-actions">
          <button
            onClick={onRetakeTest}
            className="retake-test-button"
          >
            Retake Test
          </button>
        </div>
      </div>

      {pastScores.length > 0 ? (
        <ul className="past-scores-list">
          {pastScores.map((score) => (
            <li key={score.id} className="past-score-item">
              <div>
                <p className="past-score-text">
                  Score: <span className="score-value">{score.score}/{score.totalQuestions}</span>
                  {/* NEW: Display negative marking detail for mock exams */}
                  {score.difficulty === 'Mock Exam' && score.negativeMarking && (
                    <span className="negative-marking-label">(Negative Marking: {score.negativeMarking})</span>
                  )}
                </p>
                <p className="past-score-details">Subject: {score.subject || 'N/A'}</p>
                <p className="past-score-details">Submitted on: {new Date(score.timestamp).toLocaleString()}</p>
              </div>
              <span className={`difficulty-tag ${score.difficulty.replace(/\s/g, '-')}`}>
                {score.difficulty || 'N/A'}
              </span>
              {score.questionsAttempted && score.questionsAttempted.length > 0 && (
                <button
                  onClick={() => onReviewTest(score)}
                  className="review-past-test-button"
                >
                  Review Test
                </button>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="no-scores-message">No past scores found. Take a test to see your history!</p>
      )}
      <div className="user-id-display">
        Your User ID: <span className="user-id-value">{userId}</span>
      </div>
    </div>
  );
};

export default ResultsPage;
