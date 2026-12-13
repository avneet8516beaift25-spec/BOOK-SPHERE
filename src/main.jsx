import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App, { AppProvider } from './App.jsx';
import './style.css';
import './extra.css';
createRoot(document.getElementById('root')).render(
  <BrowserRouter><AppProvider><App /></AppProvider></BrowserRouter>
);
 