import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { initializeNotifications } from './lib/notifications'
import { initializeAnalytics } from './lib/analytics'

// Initialize notifications on app start
if ('serviceWorker' in navigator) {
  initializeNotifications();
}

// Initialize analytics (replace with your domain)
initializeAnalytics('your-domain.com');

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
