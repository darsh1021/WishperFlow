import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import { PrescriptionProvider } from './context/PrescriptionContext';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <PrescriptionProvider>
      <App />
    </PrescriptionProvider>
  </React.StrictMode>
);
