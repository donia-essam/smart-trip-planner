import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import ErrorBoundary from './components/ErrorBoundary'
import { TripProvider } from './context/TripProvider'
import './styles.css'

const theme = localStorage.getItem('wayfarer-theme')
if (theme === 'dark') document.documentElement.classList.add('dark')
if (import.meta.env.DEV && import.meta.env.VITE_ENABLE_MSW === 'true') {
  const { worker } = await import('./mocks/browser')
  await worker.start({ onUnhandledRequest: 'bypass' })
}
createRoot(document.getElementById('root')).render(<React.StrictMode><ErrorBoundary><TripProvider><App/></TripProvider></ErrorBoundary></React.StrictMode>)
