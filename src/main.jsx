import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './assets/colors_and_type.css';
import './assets/components.css';
import './index.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
