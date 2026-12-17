import { AlertTriangle, RefreshCw } from 'lucide-react'
import { Component, type ErrorInfo, type ReactNode } from 'react'

interface State {
  error: Error | null
}

/** Catches render errors so the user never sees a blank screen. */
export class ErrorBoundary extends Component<{ children: ReactNode; resetKey?: string }, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[ui] render error', error, info.componentStack)
  }

  componentDidUpdate(prev: { resetKey?: string }) {
    if (this.state.error && prev.resetKey !== this.props.resetKey) this.setState({ error: null })
  }

  render() {
    if (!this.state.error) return this.props.children
    return (
      <div role="alert" className="flex min-h-[50vh] flex-col items-center justify-center gap-4 p-8 text-center">
        <div className="grid size-14 place-items-center rounded-2xl border border-coral/30 bg-coral/10 text-coral">
          <AlertTriangle className="size-6" />
        </div>
        <div>
          <p className="text-lg font-semibold">Something went wrong on this screen</p>
          <p className="mt-1 text-sm text-muted">The rest of the app is still running. Reload this view to continue.</p>
        </div>
        <button
          onClick={() => this.setState({ error: null })}
          className="inline-flex items-center gap-2 rounded-xl border border-line bg-ink-700/70 px-4 py-2 text-sm hover:border-line-strong"
        >
          <RefreshCw className="size-4" /> Try again
        </button>
      </div>
    )
  }
}
