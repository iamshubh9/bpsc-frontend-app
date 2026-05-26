// bpsc-frontend-app/src/index.js
import React from 'react';
import ReactDOM from 'react-dom/client'; // Import ReactDOM for rendering React components to the DOM
import './index.css'; // Import our global CSS styles, defined in src/index.css
import App from './App'; // Import our main application component, which is defined in src/App.js

// This line finds the HTML element in public/index.html with the ID 'root'.
// This is where our entire React application will be "mounted" or injected into the web page.
const root = ReactDOM.createRoot(document.getElementById('root'));

// The .render() method tells React to display the <App /> component.
// <React.StrictMode> is a tool for highlighting potential problems in an application.
// It does not render any visible UI. It activates additional checks and warnings for its descendants.
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);