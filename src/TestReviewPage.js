// bpsc-frontend-app/src/TestReviewPage.js
import React, { useState } from 'react';
import axios from 'axios';
import ReactMarkdown from 'react-markdown';
import './TestReviewPage.css'; // Import CSS specific to the TestReviewPage
import './index.css'; // Ensure global styles are imported for shared elements

//const EXPLANATION_API_URL = 'http://localhost:8081/api/explanation/generate';
const EXPLANATION_API_URL = 'https://prep-x-backend-8298402392.us-central1.run.app/api/explanation/generate';

const TestReviewPage = ({ reviewData, onBackToResults, onBackToDashboard }) => {
  const [explanationState, setExplanationState] = useState({}); // To store explanations for each question
  const [loadingExplanation, setLoadingExplanation] = useState(null); // To track which question is loading

  const getExplanation = async (question, userAnswerIndex) => {
    setLoadingExplanation(question.id);
    setExplanationState(prev => ({ ...prev, [question.id]: '...' })); // Set a loading placeholder
    try {
      const response = await axios.post(EXPLANATION_API_URL, {
        question,
        userAnswerIndex
      });
      setExplanationState(prev => ({ ...prev, [question.id]: response.data.explanation }));
    } catch (error) {
      console.error("Error fetching explanation:", error);
      setExplanationState(prev => ({ ...prev, [question.id]: 'Failed to load explanation.' }));
    } finally {
      setLoadingExplanation(null);
    }
  };

  if (!reviewData || !reviewData.questionsAttempted || !reviewData.userSelectedAnswers) {
    return (
      <div className="review-page-container">
        <div className="error-container">
          <p className="error-text">No test data available for review.</p>
          <div className="review-actions-bottom">
            <button onClick={onBackToResults} className="header-nav-button">Back to Results</button> {/* <-- CHANGED: Applied header-nav-button class */}
            <button onClick={onBackToDashboard} className="header-nav-button">Back to Dashboard</button> {/* <-- CHANGED: Applied header-nav-button class */}
          </div>
        </div>
      </div>
    );
  }

  const { questionsAttempted, userSelectedAnswers, subject, difficulty, score, totalQuestions, timestamp } = reviewData;

  return (
    <div className="review-page-container">
      <div className="review-header">
        <h2 className="review-main-title">Test Review</h2>
        <p className="review-details-summary">
          Subject: <span className="detail-value">{subject || 'N/A'}</span> |
          Difficulty: <span className="detail-value">{difficulty || 'N/A'}</span> |
          Score: <span className="detail-value">{score}/{totalQuestions}</span> |
          Date: <span className="detail-value">{new Date(timestamp).toLocaleString()}</span>
        </p>
        <div className="review-header-buttons">
          <button onClick={onBackToResults} className="header-nav-button">Back to Results</button>
          <button onClick={onBackToDashboard} className="header-nav-button">Back to Dashboard</button>
        </div>
      </div>

      <div className="review-questions-list">
        {questionsAttempted.map((q, index) => {
          const userAnswerIndex = userSelectedAnswers[q.id];
          const isCorrect = userAnswerIndex === q.correctAnswerIndex;
          const userAnswerText = userAnswerIndex !== undefined && userAnswerIndex !== -1
            ? q.options[userAnswerIndex]
            : 'Not Answered';
          const correctAnswerText = q.options[q.correctAnswerIndex];
          const hasExplanation = explanationState[q.id];

          return (
            <div key={q.id} className={`review-question-card ${isCorrect ? 'correct' : 'incorrect'}`}>
              <div className="review-question-header">
                <p className="review-question-text">
                  {index + 1}. {q.text}
                </p>
                <button
                  onClick={() => getExplanation(q, userAnswerIndex)}
                  className="get-explanation-button"
                  disabled={loadingExplanation === q.id}
                >
                  {loadingExplanation === q.id ? 'Generating...' : 'Get Explanation'}
                </button>
              </div>

              <p className="review-answer">
                Your Answer: <span className={`user-answer ${isCorrect ? 'correct-answer-text' : 'incorrect-answer-text'}`}>
                  {userAnswerText}
                </span>
              </p>
              {!isCorrect && (
                <p className="review-answer">
                  Correct Answer: <span className="correct-answer-text">
                    {correctAnswerText}
                  </span>
                </p>
              )}
               {hasExplanation && (
                <div className="review-explanation">
                  <span className="explanation-label">Explanation:</span>
                  <ReactMarkdown>{hasExplanation}</ReactMarkdown>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default TestReviewPage;
