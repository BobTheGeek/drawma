/**
 * Monitoring and Performance Tracking
 *
 * This module provides utilities for tracking application performance
 * and monitoring user interactions.
 */

import { getAnalytics, logEvent } from 'firebase/analytics'
import { app } from './firebase'

/**
 * Initialize monitoring and analytics
 * Call this once when the app starts
 */
export function initializeMonitoring() {
  try {
    const analytics = getAnalytics(app)

    // Log app initialization
    logEvent(analytics, 'app_initialized', {
      timestamp: new Date().toISOString(),
      environment: import.meta.env.MODE,
    })

    // Track page visibility changes
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          logEvent(analytics, 'page_hidden', {
            timestamp: new Date().toISOString(),
          })
        } else {
          logEvent(analytics, 'page_visible', {
            timestamp: new Date().toISOString(),
          })
        }
      })
    }

    // Track online/offline status
    if (typeof window !== 'undefined') {
      window.addEventListener('online', () => {
        logEvent(analytics, 'connection_online', {
          timestamp: new Date().toISOString(),
        })
      })

      window.addEventListener('offline', () => {
        logEvent(analytics, 'connection_offline', {
          timestamp: new Date().toISOString(),
        })
      })
    }

    console.log('Monitoring initialized')
  } catch (error) {
    console.error('Failed to initialize monitoring:', error)
  }
}

/**
 * Track custom events
 */
export function trackEvent(eventName: string, params?: Record<string, any>) {
  try {
    const analytics = getAnalytics(app)
    logEvent(analytics, eventName, {
      ...params,
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error('Failed to track event:', eventName, error)
  }
}

/**
 * Track game-specific events
 */
export const GameEvents = {
  roomCreated: (roomId: string) => {
    trackEvent('room_created', { room_id: roomId })
  },

  roomJoined: (roomId: string, playerCount: number) => {
    trackEvent('room_joined', {
      room_id: roomId,
      player_count: playerCount,
    })
  },

  gameStarted: (roomId: string, playerCount: number) => {
    trackEvent('game_started', {
      room_id: roomId,
      player_count: playerCount,
    })
  },

  roundStarted: (roomId: string, round: number) => {
    trackEvent('round_started', {
      room_id: roomId,
      round_number: round,
    })
  },

  drawingSubmitted: (roomId: string, timeSpent: number) => {
    trackEvent('drawing_submitted', {
      room_id: roomId,
      time_spent_seconds: Math.round(timeSpent / 1000),
    })
  },

  guessSubmitted: (roomId: string, correct: boolean) => {
    trackEvent('guess_submitted', {
      room_id: roomId,
      correct,
    })
  },

  gameCompleted: (roomId: string, duration: number) => {
    trackEvent('game_completed', {
      room_id: roomId,
      duration_seconds: Math.round(duration / 1000),
    })
  },
}

/**
 * Track performance metrics
 */
export const PerformanceMetrics = {
  measurePageLoad: () => {
    if (typeof window !== 'undefined' && window.performance) {
      const perfData = window.performance.timing
      const pageLoadTime = perfData.loadEventEnd - perfData.navigationStart

      trackEvent('page_load_performance', {
        load_time_ms: pageLoadTime,
        dns_time_ms: perfData.domainLookupEnd - perfData.domainLookupStart,
        server_time_ms: perfData.responseEnd - perfData.requestStart,
        dom_render_time_ms: perfData.domComplete - perfData.domLoading,
      })
    }
  },

  measureCustom: (metricName: string, startTime: number) => {
    const duration = Date.now() - startTime
    trackEvent('custom_performance', {
      metric_name: metricName,
      duration_ms: duration,
    })
    return duration
  },
}

/**
 * Error tracking utilities
 */
export const ErrorTracking = {
  trackError: (error: Error, context?: string) => {
    trackEvent('error_occurred', {
      error_message: error.message,
      error_name: error.name,
      context: context || 'unknown',
      stack_trace: error.stack?.substring(0, 500),
    })
  },

  trackWarning: (message: string, context?: string) => {
    trackEvent('warning_occurred', {
      message,
      context: context || 'unknown',
    })
  },
}

/**
 * Initialize Sentry if configured
 * This is optional and requires installing @sentry/react
 */
export function initializeSentry() {
  if (!import.meta.env.VITE_SENTRY_DSN) {
    console.log('Sentry DSN not configured, skipping initialization')
    return
  }

  try {
    // Import Sentry dynamically to avoid errors if not installed
    // @ts-ignore - Sentry may not be installed, handled gracefully
    import('@sentry/react').then((Sentry) => {
      Sentry.init({
        dsn: import.meta.env.VITE_SENTRY_DSN,
        environment: import.meta.env.MODE,
        tracesSampleRate: import.meta.env.PROD ? 0.1 : 1.0,
        beforeSend(event: any) {
          // Don't send events in development
          if (import.meta.env.DEV) {
            console.log('Would send to Sentry:', event)
            return null
          }
          return event
        },
      })

      console.log('Sentry initialized')
    }).catch((error) => {
      console.warn('Sentry not installed or failed to initialize:', error)
    })
  } catch (error) {
    console.warn('Failed to initialize Sentry:', error)
  }
}
