/**
 * DrawingCanvas Component
 *
 * Full-screen responsive canvas for drawing with mouse and touch support.
 * Features:
 * - Normalized coordinates (0-1) for resolution independence
 * - Smooth line rendering with anti-aliasing
 * - Touch and mouse event handling
 * - Performance optimized with requestAnimationFrame
 * - Prevents touch scroll/zoom during drawing
 *
 * Props:
 * - color: Player's assigned color
 * - brushSize: Current brush size (1-50)
 * - disabled: Read-only mode (default: false)
 * - onStrokeComplete: Callback when stroke is finished
 */

import { useCanvas } from './useCanvas'
import type { Stroke } from '../../types'

export interface DrawingCanvasProps {
  /**
   * Player's assigned drawing color
   */
  color: string

  /**
   * Current brush size (1-50)
   * Recommended values: 2 (thin), 4 (medium), 8 (thick)
   */
  brushSize: number

  /**
   * Disable drawing interactions (read-only mode)
   * @default false
   */
  disabled?: boolean

  /**
   * Callback fired when a stroke is completed
   */
  onStrokeComplete?: (stroke: Stroke) => void

  /**
   * Additional CSS classes
   */
  className?: string
}

/**
 * DrawingCanvas - Main interactive drawing surface
 */
export function DrawingCanvas({
  color,
  brushSize,
  disabled = false,
  onStrokeComplete,
  className = '',
}: DrawingCanvasProps) {
  const {
    canvasRef,
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
    handleMouseLeave,
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd,
  } = useCanvas({
    color,
    brushSize,
    disabled,
    onStrokeComplete,
    autoRender: true,
  })

  return (
    <canvas
      ref={canvasRef}
      className={`drawing-canvas ${className}`}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseLeave}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      style={{
        width: '100%',
        height: '100%',
        touchAction: 'none', // Prevent default touch behaviors
        cursor: disabled ? 'default' : 'crosshair',
        display: 'block',
      }}
    />
  )
}
