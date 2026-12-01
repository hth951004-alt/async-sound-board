import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import App from './App.jsx'
import CursorTrail from './CursorTrail.jsx'
import HomePage from './landing/HomePage.jsx'
import './styles.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <CursorTrail />
    <HashRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/board" element={<App />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  </StrictMode>,
)
