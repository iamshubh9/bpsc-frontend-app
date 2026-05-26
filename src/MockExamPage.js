// src/main/frontend/bpsc-frontend-app/src/MockExamPage.js
import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import './MockExamPage.css'; // Import dedicated CSS
import './index.css'; // Global styles

//const MOCK_EXAM_API_URL = 'http://localhost:8081/api/mock-exam/latest';
const MOCK_EXAM_API_URL = 'https://prep-x-backend-8298402392.us-central1.run.app/api/mock-exam/latest';
//const MOCK_EXAM_SUBMIT_API_URL = 'http://localhost:8081/api/mock-exam/submit';
const MOCK_EXAM_SUBMIT_API_URL = 'https://prep-x-backend-8298402392.us-central1.run.app/api/mock-exam/submit';

const MockExamPage = ({ userId, onExamSubmitted, onBackToDashboard }) => {
  const [mockExam, setMockExam] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const timerRef = useRef(null);

  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const fetchMockExam = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get(MOCK_EXAM_API_URL);
      const examData = response.data;
      setMockExam(examData);
      setQuestions(examData.questions);
      setSelectedAnswers({});
      setTimeLeft(examData.durationMinutes * 60);

      timerRef.current = setInterval(() => {
        setTimeLeft(prevTime => {
          if (prevTime <= 1) {
            clearInterval(timerRef.current);
            timerRef.current = null;
            handleSubmitExam(new Event('submit')); // Auto-submit when time runs out
            return 0;
          }
          return prevTime - 1;
        });
      }, 1000);

    } catch (err) {
      console.error("Failed to fetch mock exam:", err);
      setError(err.response?.data || "Failed to load mock exam. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMockExam();
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);

  const handleAnswerSelect = (questionId, optionIndex) => {
    setSelectedAnswers(prev => ({
      ...prev,
      [questionId]: optionIndex
    }));
  };

  const handleSubmitExam = async (e) => {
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
        mockExamId: mockExam.id,
        userSelectedAnswers: selectedAnswers
      };

      const response = await axios.post(MOCK_EXAM_SUBMIT_API_URL, submission);
      onExamSubmitted({
        ...response.data,
        questionsAttempted: questions,
        userSelectedAnswers: selectedAnswers
      });
    } catch (err) {
      console.error("Failed to submit mock exam:", err);
      setError(err.response?.data || "Failed to submit mock exam.");
    } finally {
      setSubmitting(false);
    }
  };

  const isInteractionDisabled = loading || submitting || timeLeft === 0;

  return (
    <div className="mock-exam-page-container">
      <div className="mock-exam-header">
        <button onClick={onBackToDashboard} className="back-button">Back to Dashboard</button>
        <div className="mock-exam-details-display">
          <h2 className="mock-exam-main-title">{mockExam?.title || 'Mock Exam'}</h2>
          <p className="mock-exam-sub-details">
            Total Questions: <span className="detail-value">{mockExam?.totalQuestions || 'N/A'}</span> |
            Duration: <span className="detail-value">{mockExam?.durationMinutes || 'N/A'} minutes</span> |
            Negative Marking: <span className="detail-value">{mockExam?.negativeMarking || 'N/A'}</span>
          </p>
        </div>
        <div className={`timer-display ${timeLeft <= 60 ? 'warning' : ''}`}>
          Time Left: {formatTime(timeLeft)}
        </div>
      </div>

      <form onSubmit={handleSubmitExam}>
        {loading && (
          <div className="loading-animation-container">
            <div className="loader"></div>
            <p className="loading-message">Generating your mock exam...</p>
            <p className="loading-sub-message">This might take a few moments as we fetch a full 150-question paper.</p>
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
                    {submitting ? 'Submitting...' : 'Submit Exam'}
                </button>
            </div>

            {questions.map((q, index) => (
              <div key={q.id} className="question-card">
                <p className="question-text">
                  {index + 1}. {q.text}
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
                {submitting ? 'Submitting...' : 'Submit Exam'}
              </button>
            </div>
          </>
        )}

        {!loading && !error && questions.length === 0 && (
             <p className="no-questions-message">No mock exam available. Please try again later.</p>
        )}
      </form>
    </div>
  );
};

export default MockExamPage;
