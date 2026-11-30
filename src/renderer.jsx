import React from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/vt323';
import App from './App';
import './index.css';
import { playClick } from './sounds';

document.addEventListener('mousedown', playClick);

createRoot(document.getElementById('root')).render(<App />);