import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import AdminPanel from './AdminPanel.jsx';
import './styles.css';
import './admin.css';

const path = window.location.pathname;
const Root = (path === '/admin' || path === '/admin/') ? AdminPanel : App;

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <Root />
    </BrowserRouter>
  </React.StrictMode>
);
