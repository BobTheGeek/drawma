/**
 * DrawingViewer Component
 *
 * Read-only canvas for viewing drawings (no interaction).
 * Used in:
 * - Guessing phase (players view the drawer's work)
 * - Recap phase (reviewing round drawings)
 * - Spectator mode (watching live drawing)
 *
 * Features:
 * - Renders strokes from array (no store dependency)
 * - Auto-scales to fit container
 * - Supports custom dimensions
 * - Real-time updates when strokes prop changes
 */

import { useEffect, useRef } from 'react'
import {
  setupCanvas,
  renderAllStrokes,
  resizeCanvas,
} from './canvasUtils'
import type { Stroke } from '../../types'

export interface DrawingViewerProps {
  /**
   * Array of strokes to render
   */
  strokes: Stroke[]

  /**
   * Canvas width in pixels (optional, defaults to container width)
   */
  width?: number

  /**
   * Canvas height in pixels (optional, defaults to container height)
   */
  height?: number

  /**
   * Additional CSS classes
   */
  className?: string

  /**
   * Background color
   */
  backgroundColor?: string
}

/**
 * DrawingViewer - Read-only canvas for viewing strokes
 */
export function DrawingViewer({
  strokes,
  width,
  height,
  className = '',
  backgroundColor = '#ffffff',
}: DrawingViewerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null)
  const animationFrameRef = useRef<number | null>(null)

  /**
   * Initialize canvas
   */
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    // Setup canvas with DPI scaling
    const ctx = setupCanvas(canvas)
    ctxRef.current = ctx

    // Handle window resize
    const handleResize = () => {
      if (canvas && ctxRef.current) {
        resizeCanvas(canvas, false)
        // Re-render after resize
        renderAllStrokes(ctxRef.current, canvas, strokes)
      }
    }

    window.addEventListener('resize', handleResize)

    return () => {
      window.removeEventListener('resize', handleResize)
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
      }
    }
  }, [])

  /**
   * Render strokes when they change
   */
  useEffect(() => {
    if (!canvasRef.current || !ctxRef.current) return

    // Cancel any pending animation frame
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current)
    }

    // Schedule render on next frame
    animationFrameRef.current = requestAnimationFrame(() => {
      if (ctxRef.current && canvasRef.current) {
        renderAllStrokes(ctxRef.current, canvasRef.current, strokes)
      }
    })
  }, [strokes])

  /**
   * Render background color when it changes
   */
  useEffect(() => {
    if (!canvasRef.current || !ctxRef.current) return

    const canvas = canvasRef.current
    const ctx = ctxRef.current

    // Fill background
    if (backgroundColor && backgroundColor !== 'transparent') {
      const rect = canvas.getBoundingClientRect()
      ctx.fillStyle = backgroundColor
      ctx.fillRect(0, 0, rect.width, rect.height)
    }

    // Re-render strokes
    renderAllStrokes(ctx, canvas, strokes)
  }, [backgroundColor, strokes])

  return (
    <canvas
      ref={canvasRef}
      className={`drawing-viewer ${className}`}
      style={{
        width: width ? `${width}px` : '100%',
        height: height ? `${height}px` : '100%',
        display: 'block',
        cursor: 'default',
        backgroundColor,
      }}
    />
  )
}
