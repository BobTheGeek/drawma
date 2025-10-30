/**
 * Drawing Features - Exports
 *
 * This module exports all drawing-related components, hooks, and utilities.
 */

// Components
export { DrawingCanvas } from './DrawingCanvas'
export type { DrawingCanvasProps } from './DrawingCanvas'

export { DrawingToolbar, BRUSH_SIZES } from './DrawingToolbar'
export type { DrawingToolbarProps } from './DrawingToolbar'

export { DrawingViewer } from './DrawingViewer'
export type { DrawingViewerProps } from './DrawingViewer'

// Hooks
export { useCanvas } from './useCanvas'
export type { UseCanvasOptions, UseCanvasReturn } from './useCanvas'

export { useDrawingSync, useDrawingViewer } from './useDrawingSync'
export type { UseDrawingSyncOptions, UseDrawingSyncReturn } from './useDrawingSync'

// Utilities
export {
  setupCanvas,
  resizeCanvas,
  clearCanvas,
  normalizeCoordinates,
  denormalizeCoordinates,
  getMouseCoordinates,
  getTouchCoordinates,
  renderStroke,
  renderAllStrokes,
  optimizeStrokePoints,
  captureCanvasAsBase64,
  isPointInBounds,
  calculateDistance,
} from './canvasUtils'
