// bpsc-frontend-app/src/Chatbot.js
import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import ReactMarkdown from 'react-markdown';
import './Chatbot.css'; // Import Chatbot-specific CSS

//const CHAT_API_URL = 'http://localhost:8081/api/chat/query';
const CHAT_API_URL = 'https://prep-x-backend-8298402392.us-central1.run.app/api/chat/query';
//const CHAT_SESSIONS_API_URL = 'http://localhost:8081/api/chat/sessions';
const CHAT_SESSIONS_API_URL = 'https://prep-x-backend-8298402392.us-central1.run.app/api/chat/sessions';

const Chatbot = ({ userId, isTestActive }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isNoteOpen, setIsNoteOpen] = useState(false);
  const [noteContent, setNoteContent] = useState(localStorage.getItem('userNote') || '');
  const [chatSessions, setChatSessions] = useState([]);
  const [activeSessionId, setActiveSessionId] = useState(null);
  const messagesEndRef = useRef(null);

  const fetchChatSessions = async () => {
    if (!userId) return;
    try {
      const response = await axios.get(`${CHAT_SESSIONS_API_URL}/${userId}`);
      setChatSessions(response.data);
      if (response.data.length > 0 && !activeSessionId) {
        const latestSession = response.data.sort((a, b) => new Date(b.lastUpdated) - new Date(a.lastUpdated))[0];
        setActiveSessionId(latestSession.id);
        setMessages(latestSession.chatHistory.map(msg => ({ sender: msg.role, text: msg.parts[0].text })));
      }
    } catch (error) {
      console.error("Error fetching chat sessions:", error);
    }
  };

  useEffect(() => {
    fetchChatSessions();
  }, [userId]);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  useEffect(() => {
    localStorage.setItem('userNote', noteContent);
  }, [noteContent]);

  const sendMessage = async () => {
    if (input.trim() === '' || loading) return;

    const userMessage = { role: 'user', parts: [{ text: input }] };
    setMessages(prevMessages => [...prevMessages, { sender: 'user', text: input }]);
    setInput('');
    setLoading(true);

    try {
      const payload = {
        userId: userId,
        query: userMessage.parts[0].text,
        sessionId: activeSessionId,
        chatHistory: messages.map(msg => ({ role: msg.sender, parts: [{ text: msg.text }] }))
      };

      const response = await axios.post(CHAT_API_URL, payload);

      setMessages(response.data.chatHistory.map(msg => ({ sender: msg.role, text: msg.parts[0].text })));
      setActiveSessionId(response.data.sessionId);

    } catch (error) {
      console.error("Error sending message to chatbot:", error);
      setMessages(prevMessages => [...prevMessages, { sender: 'ai', text: "Sorry, I couldn't process that. Please try again." }]);
    } finally {
      setLoading(false);
      fetchChatSessions();
    }
  };

  const toggleNote = () => {
    setIsNoteOpen(prev => !prev);
  };

  const startNewChat = () => {
    setActiveSessionId(null);
    setMessages([]);
    setIsOpen(true);
    setInput('');
  };

  const loadChatSession = (session) => {
    setActiveSessionId(session.id);
    setMessages(session.chatHistory.map(msg => ({ sender: msg.role, text: msg.parts[0].text })));
    setIsOpen(true);
  };

  if (isTestActive) {
    return null;
  }

  return (
    <>
      {isNoteOpen && (
        <div className="notepad-container">
          <div className="notepad-header">
            <h3>My Notes</h3>
            <button onClick={toggleNote} className="notepad-close-button">X</button>
          </div>
          <textarea
            value={noteContent}
            onChange={(e) => setNoteContent(e.target.value)}
            placeholder="Write your notes here..."
            className="notepad-textarea"
          />
        </div>
      )}
      <div className={`chatbot-container ${isOpen ? 'open' : 'minimized'}`}>
        <div className="chatbot-header" onClick={() => setIsOpen(!isOpen)}>
          <h3>Your Own AI</h3>
          <span className="minimize-button">{isOpen ? '−' : '+'}</span>
        </div>
        {isOpen && (
          <div className="chatbot-body">
            <div className="chat-sessions-sidebar">
              <button onClick={startNewChat} className="new-chat-button">New Chat</button>
              <div className="chat-sessions-list">
                {chatSessions.map(session => (
                  <div
                    key={session.id}
                    className={`chat-session-item ${session.id === activeSessionId ? 'active' : ''}`}
                    onClick={() => loadChatSession(session)}
                  >
                    {session.title || 'Untitled Chat'}
                  </div>
                ))}
              </div>
            </div>
            <div className="chat-main-content">
              <div className="messages-display">
                {messages.length === 0 && !loading && (
                  <p className="welcome-message">Hello! Ask me anything about BPSC exams.</p>
                )}
                {messages.map((msg, index) => (
                  <div key={index} className={`message ${msg.sender}`}>
                    {msg.sender === 'ai' ? <ReactMarkdown>{msg.text}</ReactMarkdown> : msg.text}
                  </div>
                ))}
                {loading && (
                  <div className="message ai loading">
                    <span>.</span><span>.</span><span>.</span>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
              <div className="chatbot-input-area">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      sendMessage();
                    }
                  }}
                  placeholder="Type your question..."
                  disabled={loading}
                />
                <div className="chatbot-buttons">
                  <button onClick={sendMessage} disabled={loading}>Send</button>
                  <button onClick={toggleNote} className="note-button" disabled={loading}>Note</button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default Chatbot;
