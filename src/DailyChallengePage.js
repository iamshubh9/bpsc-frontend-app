// bpsc-frontend-app/src/DailyChallengePage.js
import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import './DailyChallengePage.css'; // NEW: Import dedicated CSS
import './index.css'; // Global styles

//const CHALLENGE_QUESTIONS_API_URL = 'http://localhost:8081/api/challenge/today';
const CHALLENGE_QUESTIONS_API_URL = 'https://prep-x-backend-8298402392.us-central1.run.app/api/challenge/today';
//const CHALLENGE_SUBMIT_API_URL = 'http://localhost:8081/api/challenge/submit';
const CHALLENGE_SUBMIT_API_URL = 'https://prep-x-backend-8298402392.us-central1.run.app/api/challenge/submit';

const DailyChallengePage = ({ userId, userName, onChallengeSubmitted, onBackToDashboard }) => {
  const [questions, setQuestions] = useState([]);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [timeLeft, setTimeLeft] = useState(0); // Daily challenge might not be timed initially, but structure is here
  const timerRef = useRef(null);

  // Function to format time (if a timer is added later)
  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const fetchDailyChallengeQuestions = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get(CHALLENGE_QUESTIONS_API_URL);
      setQuestions(response.data);
      setSelectedAnswers({});
      // No timer for daily challenge initially, but if added, setTimeLeft here
    } catch (err) {
      console.error("Failed to fetch daily challenge questions:", err);
      setError(err.response?.data || "Failed to load daily challenge questions. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDailyChallengeQuestions();
    // Cleanup function for useEffect: clear the timer if it's ever active
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []); // Empty dependency array means this runs once on mount

  const handleAnswerSelect = (questionId, optionIndex) => {
    setSelectedAnswers(prev => ({
      ...prev,
      [questionId]: optionIndex
    }));
  };

  const handleSubmitChallenge = async (e) => {
    if (e && typeof e.preventDefault === 'function') {
      e.preventDefault();
    }
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    setSubmitting(true);
    setError(null);
    try {
      const submission = {
        userId: userId,
        userSelectedAnswers: selectedAnswers,
        questionsAttempted: questions // Pass the questions for scoring and review
      };

      const response = await axios.post(CHALLENGE_SUBMIT_API_URL, submission);
      onChallengeSubmitted({
        ...response.data,
        subject: "Daily Challenge", // Fixed subject for display
        difficulty: "hard", // Fixed difficulty for display
        questionsAttempted: questions,
        userSelectedAnswers: selectedAnswers
      });
    } catch (err) {
      console.error("Failed to submit daily challenge:", err);
      setError(err.response?.data || "Failed to submit daily challenge. You might have already attempted it today.");
    } finally {
      setSubmitting(false);
    }
  };

  const isInteractionDisabled = loading || submitting; // No timer check here initially

  return (
    <div className="daily-challenge-page-container">
      <div className="daily-challenge-header">
        <button onClick={onBackToDashboard} className="back-button">Back to Dashboard</button>
        <div className="challenge-details-display">
          <h2 className="challenge-main-title">Daily Challenge</h2>
          <p className="challenge-sub-details">
            25 Questions | Negative Marking Applies
          </p>
        </div>
        {/* Timer display can be added here if the daily challenge becomes timed */}
      </div>

      <form onSubmit={handleSubmitChallenge}>
        {loading && (
          <div className="loading-animation-container">
            <div className="loader"></div>
            <p className="loading-message">Get ready to ace the X!</p>
            <p className="loading-sub-message">Your daily challenge is being prepared...</p>
          </div>
        )}

        {error && !loading && (
          <div className="error-container">
            <p className="error-text">{error}</p>
          </div>
        )}

        {!loading && !error && questions.length > 0 && (
          <>
            <div className="top-submit-button-container">
                <button
                    type="submit"
                    className="submit-test-button top-submit-button"
                    disabled={isInteractionDisabled}
                >
                    {submitting ? 'Submitting...' : 'Submit Challenge'}
                </button>
            </div>

            {questions.map((q, index) => (
              <div key={q.id} className="question-card">
                <p className="question-text">
                  {index + 1}. {q.text}
                  {/* Difficulty and Subject tags are not shown as per request */}
                </p>
                <div className="options-container">
                  {q.options.map((option, optIndex) => (
                    <label
                      key={optIndex}
                      className={`option-label ${selectedAnswers[q.id] === optIndex ? 'selected' : ''}`}
                    >
                      <input
                        type="radio"
                        name={`question-${q.id}`}
                        value={optIndex}
                        checked={selectedAnswers[q.id] === optIndex}
                        onChange={() => handleAnswerSelect(q.id, optIndex)}
                        className="option-radio"
                        disabled={isInteractionDisabled}
                      />
                      <span className="option-text">{option}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}

            <div className="submit-button-container">
              <button
                type="submit"
                className="submit-test-button"
                disabled={isInteractionDisabled}
              >
                {submitting ? 'Submitting...' : 'Submit Challenge'}
              </button>
            </div>
          </>
        )}

        {!loading && !error && questions.length === 0 && (
             <p className="no-questions-message">No daily challenge questions available. Please check back later.</p>
        )}
      </form>
    </div>
  );
};

export default DailyChallengePage;
