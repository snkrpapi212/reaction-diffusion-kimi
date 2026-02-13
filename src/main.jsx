import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './ui/App.jsx';
import './styles.css';

/**
 * Application entry point.
 * Renders the Gray-Scott reaction-diffusion simulator.
 */

// Create root and render app
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
