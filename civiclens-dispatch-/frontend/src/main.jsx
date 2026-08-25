import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClientProvider } from '@tanstack/react-query'

import '@fontsource/inter/400.css'
import '@fontsource/inter/500.css'
import '@fontsource/inter/600.css'
import '@fontsource/inter/700.css'

import './index.css'
import App from './App.jsx'
import StyleGuide from './pages/StyleGuide.jsx'
import { AuthProvider } from './context/AuthProvider.jsx'
import { ErrorBoundary } from './components/ErrorBoundary.jsx'
import { IncidentStreamProvider } from './data/stream.jsx'
import { queryClient } from './data/queryClient.js'

const showStyleGuide = new URLSearchParams(window.location.search).has('styleguide')

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      {showStyleGuide ? (
        <StyleGuide />
      ) : (
        <QueryClientProvider client={queryClient}>
          <AuthProvider>
            <IncidentStreamProvider>
              <App />
            </IncidentStreamProvider>
          </AuthProvider>
        </QueryClientProvider>
      )}
    </ErrorBoundary>
  </StrictMode>,
)
