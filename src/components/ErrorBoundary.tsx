import { Component, ReactNode } from 'react'
import { getAnalytics, logEvent } from 'firebase/analytics'
import { app } from '@/lib/firebase'

interface ErrorBoundaryProps {
  children: ReactNode
  fallback?: ReactNode
}

interface ErrorBoundaryState {
  hasError: boolean
  error?: Error
}

/**
 * ErrorBoundary Component
 *
 * Catches React errors in child components and logs them to Firebase Analytics.
 * Prevents the entire app from crashing when a component error occurs.
 *
 * Usage:
 * ```tsx
 * <ErrorBoundary>
 *   <YourComponent />
 * </ErrorBoundary>
 * ```
 *
 * Or with custom fallback:
 * ```tsx
 * <ErrorBoundary fallback={<CustomErrorUI />}>
 *   <YourComponent />
 * </ErrorBoundary>
 * ```
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    // Log error to console in development
    if (import.meta.env.DEV) {
      console.error('ErrorBoundary caught error:', error, errorInfo)
    }

    // Log to Firebase Analytics in production
    try {
      const analytics = getAnalytics(app)
      logEvent(analytics, 'exception', {
        description: error.message,
        fatal: false,
        error_name: error.name,
        error_stack: error.stack?.substring(0, 500), // Limit stack trace length
        component_stack: errorInfo.componentStack?.substring(0, 500),
        timestamp: new Date().toISOString(),
      })
    } catch (analyticsError) {
      // Silently fail if analytics isn't available
      console.error('Failed to log error to analytics:', analyticsError)
    }

    // Optional: Send to Sentry if configured
    if (import.meta.env.VITE_SENTRY_DSN && typeof window !== 'undefined') {
      try {
        // @ts-expect-error Sentry may or may not be loaded
        if (window.Sentry) {
          // @ts-expect-error Sentry may or may not be loaded
          window.Sentry.captureException(error, {
            contexts: {
              react: {
                componentStack: errorInfo.componentStack,
              },
            },
          })
        }
      } catch (sentryError) {
        console.error('Failed to send error to Sentry:', sentryError)
      }
    }
  }

  handleReset = () => {
    this.setState({ hasError: false, error: undefined })
  }

  render() {
    if (this.state.hasError) {
      // Use custom fallback if provided
      if (this.props.fallback) {
        return this.props.fallback
      }

      // Default error UI
      return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-900 via-blue-900 to-teal-900 p-4">
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 max-w-md w-full text-center">
            <div className="mb-6">
              <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg
                  className="w-8 h-8 text-red-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                  />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">
                Oops! Something went wrong
              </h2>
              <p className="text-gray-300 mb-6">
                Don't worry, we've logged this error and will look into it.
              </p>
            </div>

            {import.meta.env.DEV && this.state.error && (
              <details className="mb-6 text-left">
                <summary className="cursor-pointer text-sm text-gray-400 hover:text-gray-300">
                  Error Details (Development Only)
                </summary>
                <div className="mt-2 p-3 bg-black/30 rounded text-xs text-red-300 font-mono overflow-auto max-h-40">
                  <div className="mb-2">
                    <strong>Error:</strong> {this.state.error.message}
                  </div>
                  {this.state.error.stack && (
                    <div>
                      <strong>Stack:</strong>
                      <pre className="mt-1 whitespace-pre-wrap">
                        {this.state.error.stack}
                      </pre>
                    </div>
                  )}
                </div>
              </details>
            )}

            <div className="space-y-3">
              <button
                onClick={this.handleReset}
                className="w-full px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold rounded-xl transition-all"
              >
                Try Again
              </button>
              <button
                onClick={() => window.location.href = '/'}
                className="w-full px-6 py-3 bg-white/10 hover:bg-white/20 text-white font-semibold rounded-xl transition-all"
              >
                Go to Home
              </button>
            </div>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}

/**
 * Helper function to log errors manually
 * Use this for catching and logging errors outside of React components
 */
export function logError(error: Error, context?: string) {
  // Log to console in development
  if (import.meta.env.DEV) {
    console.error(`Error ${context ? `in ${context}` : ''}:`, error)
  }

  // Log to Firebase Analytics
  try {
    const analytics = getAnalytics(app)
    logEvent(analytics, 'exception', {
      description: error.message,
      fatal: false,
      error_name: error.name,
      context: context || 'unknown',
      timestamp: new Date().toISOString(),
    })
  } catch (analyticsError) {
    console.error('Failed to log error to analytics:', analyticsError)
  }

  // Log to Sentry if configured
  if (import.meta.env.VITE_SENTRY_DSN && typeof window !== 'undefined') {
    try {
      // @ts-expect-error Sentry may or may not be loaded
      if (window.Sentry) {
        // @ts-expect-error Sentry may or may not be loaded
        window.Sentry.captureException(error, {
          tags: {
            context: context || 'unknown',
          },
        })
      }
    } catch (sentryError) {
      console.error('Failed to send error to Sentry:', sentryError)
    }
  }
}
