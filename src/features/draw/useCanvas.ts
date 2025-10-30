/**
 * useCanvas Hook - Reusable Canvas Operations
 *
 * This hook provides a clean interface for canvas drawing operations,
 * integrating with the drawing store and providing methods for:
 * - Drawing management (start, move, end)
 * - Undo/redo operations
 * - Canvas clearing
 * - Image export
 */

import { useRef, useEffect, useCallback } from 'react'
import { useDrawingStore, useAllStrokes } from '../../stores/drawingStore'
import {
  setupCanvas,
  renderAllStrokes,
  getMouseCoordinates,
  getTouchCoordinates,
  captureCanvasAsBase64,
  clearCanvas as clearCanvasUtil,
  resizeCanvas,
} from './canvasUtils'
import type { Stroke } from '../../types'

export interface UseCanvasOptions {
  /**
   * Canvas color (player's assigned color)
   */
  color?: string

  /**
   * Brush size (1-50)
   */
  brushSize?: number

  /**
   * Callback when stroke is completed
   */
  onStrokeComplete?: (stroke: Stroke) => void

  /**
   * Whether drawing is disabled (read-only mode)
   */
  disabled?: boolean

  /**
   * Whether to auto-render strokes from store
   */
  autoRender?: boolean
}

export interface UseCanvasReturn {
  /**
   * Canvas element ref - attach to <canvas ref={canvasRef} />
   */
  canvasRef: React.RefObject<HTMLCanvasElement>

  /**
   * Start drawing at coordinates
   */
  startDrawing: (x: number, y: number) => void

  /**
   * Continue drawing to coordinates
   */
  continueDrawing: (x: number, y: number) => void

  /**
   * End drawing
   */
  endDrawing: () => void

  /**
   * Handle mouse down event
   */
  handleMouseDown: (event: React.MouseEvent<HTMLCanvasElement>) => void

  /**
   * Handle mouse move event
   */
  handleMouseMove: (event: React.MouseEvent<HTMLCanvasElement>) => void

  /**
   * Handle mouse up event
   */
  handleMouseUp: () => void

  /**
   * Handle mouse leave event
   */
  handleMouseLeave: () => void

  /**
   * Handle touch start event
   */
  handleTouchStart: (event: React.TouchEvent<HTMLCanvasElement>) => void

  /**
   * Handle touch move event
   */
  handleTouchMove: (event: React.TouchEvent<HTMLCanvasElement>) => void

  /**
   * Handle touch end event
   */
  handleTouchEnd: (event: React.TouchEvent<HTMLCanvasElement>) => void

  /**
   * Undo last stroke
   */
  undo: () => void

  /**
   * Clear entire canvas
   */
  clear: () => void

  /**
   * Export canvas as base64 image
   */
  exportImage: () => string

  /**
   * Manually render strokes (if autoRender is false)
   */
  render: (strokes?: Stroke[]) => void

  /**
   * Check if currently drawing
   */
  isDrawing: boolean

  /**
   * Check if can undo
   */
  canUndo: boolean
}

/**
 * Main useCanvas hook
 */
export function useCanvas(options: UseCanvasOptions = {}): UseCanvasReturn {
  const {
    color,
    brushSize,
    onStrokeComplete,
    disabled = false,
    autoRender = true,
  } = options

  const canvasRef = useRef<HTMLCanvasElement>(null)
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null)
  const animationFrameRef = useRef<number | null>(null)

  // Get drawing store state and actions
  const allStrokes = useAllStrokes()
  const isDrawing = useDrawingStore((state) => state.isDrawing)
  const canUndo = useDrawingStore((state) => state.canUndo)

  const startStroke = useDrawingStore((state) => state.startStroke)
  const addPoint = useDrawingStore((state) => state.addPoint)
  const endStroke = useDrawingStore((state) => state.endStroke)
  const undoLastStroke = useDrawingStore((state) => state.undoLastStroke)
  const clearCanvas = useDrawingStore((state) => state.clearCanvas)
  const setBrushColor = useDrawingStore((state) => state.setBrushColor)
  const setBrushSize = useDrawingStore((state) => state.setBrushSize)
  const currentStroke = useDrawingStore((state) => state.currentStroke)

  /**
   * Initialize canvas and context
   */
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    // Setup canvas with DPI scaling
    const ctx = setupCanvas(canvas)
    ctxRef.current = ctx

    // Handle window resize
    const handleResize = () => {
      if (canvas) {
        resizeCanvas(canvas, false)
        // Re-render after resize
        if (ctxRef.current) {
          renderAllStrokes(ctxRef.current, canvas, allStrokes)
        }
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
   * Update brush settings when props change
   */
  useEffect(() => {
    if (color) {
      setBrushColor(color)
    }
  }, [color, setBrushColor])

  useEffect(() => {
    if (brushSize !== undefined) {
      setBrushSize(brushSize)
    }
  }, [brushSize, setBrushSize])

  /**
   * Auto-render strokes when they change
   */
  useEffect(() => {
    if (!autoRender || !canvasRef.current || !ctxRef.current) return

    // Cancel any pending animation frame
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current)
    }

    // Schedule render on next frame
    animationFrameRef.current = requestAnimationFrame(() => {
      if (ctxRef.current && canvasRef.current) {
        renderAllStrokes(ctxRef.current, canvasRef.current, allStrokes)
      }
    })
  }, [allStrokes, autoRender])

  /**
   * Start drawing at normalized coordinates
   */
  const startDrawing = useCallback(
    (x: number, y: number) => {
      if (disabled) return
      startStroke(x, y)
    },
    [disabled, startStroke]
  )

  /**
   * Continue drawing to normalized coordinates
   */
  const continueDrawing = useCallback(
    (x: number, y: number) => {
      if (disabled || !isDrawing) return
      addPoint(x, y)
    },
    [disabled, isDrawing, addPoint]
  )

  /**
   * End drawing and trigger callback
   */
  const endDrawing = useCallback(() => {
    if (disabled || !isDrawing) return

    endStroke()

    // Trigger callback with completed stroke
    if (onStrokeComplete && currentStroke) {
      onStrokeComplete(currentStroke)
    }
  }, [disabled, isDrawing, endStroke, onStrokeComplete, currentStroke])

  /**
   * Mouse event handlers
   */
  const handleMouseDown = useCallback(
    (event: React.MouseEvent<HTMLCanvasElement>) => {
      if (disabled) return

      const canvas = canvasRef.current
      if (!canvas) return

      const coords = getMouseCoordinates(event.nativeEvent, canvas)
      startDrawing(coords.x, coords.y)
    },
    [disabled, startDrawing]
  )

  const handleMouseMove = useCallback(
    (event: React.MouseEvent<HTMLCanvasElement>) => {
      if (disabled || !isDrawing) return

      const canvas = canvasRef.current
      if (!canvas) return

      const coords = getMouseCoordinates(event.nativeEvent, canvas)
      continueDrawing(coords.x, coords.y)
    },
    [disabled, isDrawing, continueDrawing]
  )

  const handleMouseUp = useCallback(() => {
    if (disabled) return
    endDrawing()
  }, [disabled, endDrawing])

  const handleMouseLeave = useCallback(() => {
    if (disabled) return
    // End stroke when mouse leaves canvas
    if (isDrawing) {
      endDrawing()
    }
  }, [disabled, isDrawing, endDrawing])

  /**
   * Touch event handlers
   */
  const handleTouchStart = useCallback(
    (event: React.TouchEvent<HTMLCanvasElement>) => {
      if (disabled) return

      // Prevent default touch behavior (scroll, zoom)
      event.preventDefault()

      const canvas = canvasRef.current
      if (!canvas) return

      const coords = getTouchCoordinates(event.nativeEvent, canvas)
      if (coords) {
        startDrawing(coords.x, coords.y)
      }
    },
    [disabled, startDrawing]
  )

  const handleTouchMove = useCallback(
    (event: React.TouchEvent<HTMLCanvasElement>) => {
      if (disabled || !isDrawing) return

      // Prevent default touch behavior
      event.preventDefault()

      const canvas = canvasRef.current
      if (!canvas) return

      const coords = getTouchCoordinates(event.nativeEvent, canvas)
      if (coords) {
        continueDrawing(coords.x, coords.y)
      }
    },
    [disabled, isDrawing, continueDrawing]
  )

  const handleTouchEnd = useCallback(
    (event: React.TouchEvent<HTMLCanvasElement>) => {
      if (disabled) return

      // Prevent default touch behavior
      event.preventDefault()

      endDrawing()
    },
    [disabled, endDrawing]
  )

  /**
   * Undo operation
   */
  const undo = useCallback(() => {
    undoLastStroke()
  }, [undoLastStroke])

  /**
   * Clear operation
   */
  const clear = useCallback(() => {
    clearCanvas()

    // Immediately clear the canvas visually
    if (ctxRef.current && canvasRef.current) {
      clearCanvasUtil(ctxRef.current, canvasRef.current)
    }
  }, [clearCanvas])

  /**
   * Export canvas as base64 image
   */
  const exportImage = useCallback((): string => {
    const canvas = canvasRef.current
    if (!canvas) return ''

    return captureCanvasAsBase64(canvas)
  }, [])

  /**
   * Manually render strokes
   */
  const render = useCallback(
    (strokes?: Stroke[]) => {
      if (!ctxRef.current || !canvasRef.current) return

      const strokesToRender = strokes || allStrokes
      renderAllStrokes(ctxRef.current, canvasRef.current, strokesToRender)
    },
    [allStrokes]
  )

  return {
    canvasRef,
    startDrawing,
    continueDrawing,
    endDrawing,
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
    handleMouseLeave,
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd,
    undo,
    clear,
    exportImage,
    render,
    isDrawing,
    canUndo,
  }
}
