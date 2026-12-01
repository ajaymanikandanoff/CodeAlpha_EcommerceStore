import { Component, type ErrorInfo, type ReactNode } from 'react'
import { AlertTriangle } from 'lucide-react'

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
  message?: string
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('AURELIA runtime error', error, info.componentStack)
  }

  render() {
    if (!this.state.hasError) return this.props.children
    return (
      <div className="grid min-h-screen place-items-center bg-ink-950 px-6 text-center text-white">
        <div className="max-w-md">
          <AlertTriangle className="mx-auto mb-6 h-10 w-10 text-champagne-300" />
          <h1 className="font-display text-4xl">Something interrupted the experience</h1>
          <p className="mt-4 text-sm text-white/60">{this.state.message || 'An unexpected error occurred.'}</p>
          <button className="btn-primary mt-8" onClick={() => window.location.assign('/')}>
            Return to home
          </button>
        </div>
      </div>
    )
  }
}
