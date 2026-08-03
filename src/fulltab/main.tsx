import React from 'react';
import ReactDOM from 'react-dom/client';
import { FullTabApp } from './FullTabApp';
import '../popup/index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <FullTabApp />
  </React.StrictMode>
);
