import { Component } from 'react'
import { TriangleAlert } from 'lucide-react'

import { Button } from './ui/Button'

// A render error used to blank the whole console with no way back, since
// nothing above App caught it. Reloading is the honest recovery here: the
// cache is in memory, so a reload is what rebuilds it.
export class ErrorBoundary extends Component {
  state = { error: null }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, info) {
    console.error('Unhandled render error', error, info)
  }

  render() {
    const { error } = this.state
    if (!error) return this.props.children

    return (
      <div className="h-screen flex items-center justify-center bg-background p-6">
        <div className="max-w-md text-center">
          <TriangleAlert size={20} className="text-sev-high mx-auto mb-3" aria-hidden="true" />
          <h1 className="text-heading text-ink mb-1">The console stopped responding</h1>
          <p className="text-body text-ink-2 mb-4">
            {error.message || 'An unexpected error occurred while rendering.'}
          </p>
          <Button variant="primary" onClick={() => window.location.reload()}>
            Reload console
          </Button>
        </div>
      </div>
    )
  }
}
