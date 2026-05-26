// bpsc-frontend-app/src/TestPage.js
import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import './TestPage.css';
import './index.css'; // Ensure global styles are imported for shared elements

// TestPage component now receives subject, difficulty, count, isTimed, duration, and subTopic as props
const TestPage = ({ onTestSubmit, userId, subject, difficulty, count, isTimed, duration, subTopic }) => {
  const [questions, setQuestions] = useState([]);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [timeLeft, setTimeLeft] = useState(duration * 60);
  const timerRef = useRef(null);

  // Function to format time for display
  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  // Function to fetch questions from the backend
  const fetchQuestions = async (isAI = false) => {
    setLoading(true);
    setError(null);
    // Clear any existing timer when new questions are fetched
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    try {
      let response;
      if (isAI) {
        // Send a POST request with QuestionGenerationRequest payload
        //response = await axios.post('http://localhost:8081/api/questions/generate', {
        response = await axios.post('https://prep-x-backend-8298402392.us-central1.run.app/api/questions/generate', {
          count: count,
          difficulty: difficulty,
          subject: subject,
          subTopic: subTopic
        });
      } else {
        // GET request for predefined questions remains the same
        //response = await axios.get('http://localhost:8081/api/questions/predefined?subject=${encodeURIComponent(subject)}');
        response = await axios.get('https://prep-x-backend-8298402392.us-central1.run.app/api/questions/predefined?subject=${encodeURIComponent(subject)}');
      }
      setQuestions(response.data);
      setSelectedAnswers({});
      setTimeLeft(duration * 60); // Reset timer when new questions are loaded

      // Start timer if it's a timed test and questions are loaded
      if (isTimed && duration > 0 && response.data.length > 0) {
        timerRef.current = setInterval(() => {
          setTimeLeft(prevTime => {
            if (prevTime <= 1) {
              clearInterval(timerRef.current);
              timerRef.current = null;
              handleSubmitTest(new Event('submit')); // Auto-submit when time runs out
              return 0;
            }
            return prevTime - 1;
          });
        }, 1000);
      }
    } catch (err) {
      console.error("Failed to fetch questions:", err);
      setError("Failed to load questions. Please check the backend connection.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // FIXED: Load AI-generated questions by default when entering the test page
    fetchQuestions(true); // Now defaults to AI questions
    // Cleanup function for useEffect: clear the timer when the component unmounts
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [subject, difficulty, count, isTimed, duration, subTopic]);

  const handleAnswerSelect = (questionId, optionIndex) => {
    setSelectedAnswers(prev => ({
      ...prev,
      [questionId]: optionIndex
    }));
  };

  const handleSubmitTest = async (e) => {
    // Prevent default form submission if triggered by an event, but allow it for auto-submit
    if (e && typeof e.preventDefault === 'function') {
      e.preventDefault();
    }

    // Clear the timer if test is submitted manually
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    setSubmitting(true);
    setError(null);
    try {
      const submission = {
        testId: "bpsc-pre-test-1",
        userId: userId,
        selectedAnswers: selectedAnswers,
        subject: subject,
        difficulty: difficulty,
        questionsAttempted: questions
      };

      //const response = await axios.post('http://localhost:8081/api/scores/submit', submission);
      const response = await axios.post('https://prep-x-backend-8298402392.us-central1.run.app/api/scores/submit', submission);
      onTestSubmit({
        ...response.data,
        subject,
        difficulty,
        questionsAttempted: questions,
        userSelectedAnswers: selectedAnswers
      });
    } catch (err) {
      console.error("Failed to submit test:", err);
      setError("Failed to submit test. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  // Determine if interaction should be disabled (loading, submitting, or time's up)
  const isInteractionDisabled = loading || submitting || (isTimed && timeLeft === 0);

  return (
    <div className="test-page-container">
      <div className="test-header">
        <div className="test-details-display">
          <h2 className="test-main-title">BPSC Prelims X Test</h2>
          <p className="test-sub-details">
            Subject: <span className="detail-value">{subject}</span> |
            Difficulty: <span className="detail-value">{difficulty}</span> |
            Questions: <span className="detail-value">{count}</span>
            {subTopic && <span className="detail-value"> | Sub-Topic: {subTopic}</span>}
          </p>
        </div>
        {/* NEW: Timer Display */}
        {isTimed && (
          <div className={`timer-display ${timeLeft <= 60 ? 'warning' : ''}`}>
            Time Left: {formatTime(timeLeft)}
          </div>
        )}
        <div className="test-control-buttons">
          {/* REMOVED: Reload Predefined button */}
          {/* <button
            onClick={() => fetchQuestions(false)}
            className="load-test-button"
            disabled={isInteractionDisabled}
          >
            Reload Predefined
          </button> */}
          <button
            onClick={() => fetchQuestions(true)}
            className="generate-ai-button"
            disabled={isInteractionDisabled}
          >
            <svg className="ai-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m7 0V5a2 2 0 012-2h2a2 2 0 012 2v6m-6 0H6"></path></svg>
            Change Question Set {/* <-- CHANGED: Button text */}
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmitTest}>
        {/* Conditional rendering for loading state */}
        {loading && (
          <div className="loading-animation-container">
            {/* Replaced spinner div with a more stylized loader */}
            <div className="loader"></div>
            <p className="loading-message">Get ready to ace the X!</p>
            <p className="loading-sub-message">Your test is being prepared...</p>
          </div>
        )}

        {/* Render questions and submit buttons only when not loading and no error */}
        {!loading && !error && questions.length > 0 && (
          <>
            {/* Top Submit Test Button */}
            <div className="top-submit-button-container">
                <button
                    type="submit"
                    className="submit-test-button top-submit-button"
                    disabled={isInteractionDisabled}
                >
                    {submitting ? 'Submitting...' : 'Submit Test'}
                </button>
            </div>

            {questions.map((q, index) => (
              <div key={q.id} className="question-card">
                <p className="question-text">
                  {index + 1}. {q.text}
                  <span className={`difficulty-tag ${q.difficulty}`}>
                    {q.difficulty ? q.difficulty.charAt(0).toUpperCase() + q.difficulty.slice(1) : 'N/A'}
                  </span>
                  <span className="subject-tag">
                    {q.subject || 'N/A'}
                  </span>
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
                {submitting ? 'Submitting...' : 'Submit Test'}
              </button>
            </div>
          </>
        )}

        {/* Message when no questions are found after loading */}
        {!loading && !error && questions.length === 0 && (
             <p className="no-questions-message">No questions found for the selected criteria. Try different options or generate AI questions.</p>
        )}
      </form>
    </div>
  );
};

export default TestPage;
