/**
 * Canvas Utilities - Performance-optimized rendering functions
 *
 * This module provides low-level canvas operations optimized for:
 * - High-DPI displays (devicePixelRatio scaling)
 * - Smooth stroke rendering with anti-aliasing
 * - Coordinate normalization (0-1 range for resolution independence)
 * - Memory-efficient rendering for up to 30 concurrent viewers
 */

import type { Stroke } from '../../types'

/**
 * Setup canvas with proper DPI scaling and rendering context
 * This ensures crisp rendering on high-DPI displays (Retina, etc.)
 *
 * @param canvas - The canvas element to initialize
 * @returns The 2D rendering context, configured and ready
 */
export function setupCanvas(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    throw new Error('Failed to get 2D context from canvas')
  }

  // Get device pixel ratio for high-DPI displays
  const dpr = window.devicePixelRatio || 1

  // Get the display size (CSS pixels)
  const rect = canvas.getBoundingClientRect()

  // Scale canvas buffer size for high-DPI
  canvas.width = rect.width * dpr
  canvas.height = rect.height * dpr

  // Scale the context to match DPI
  ctx.scale(dpr, dpr)

  // Set rendering quality
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'

  return ctx
}

/**
 * Resize canvas while maintaining aspect ratio and content
 * Call this in window resize handlers
 *
 * @param canvas - The canvas element to resize
 * @param preserveContent - Whether to preserve existing drawing (default: false)
 */
export function resizeCanvas(
  canvas: HTMLCanvasElement,
  preserveContent = false
): void {
  // Save current content if needed
  let imageData: ImageData | null = null
  const ctx = canvas.getContext('2d')

  if (preserveContent && ctx) {
    imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
  }

  // Reinitialize canvas with new size
  setupCanvas(canvas)

  // Restore content if needed
  if (imageData && ctx) {
    ctx.putImageData(imageData, 0, 0)
  }
}

/**
 * Clear the entire canvas
 *
 * @param ctx - The 2D rendering context
 * @param canvas - The canvas element
 */
export function clearCanvas(
  ctx: CanvasRenderingContext2D,
  canvas: HTMLCanvasElement
): void {
  ctx.clearRect(0, 0, canvas.width, canvas.height)
}

/**
 * Normalize coordinates from pixel space to 0-1 range
 * This makes drawings resolution-independent
 *
 * @param x - X coordinate in pixels
 * @param y - Y coordinate in pixels
 * @param width - Canvas width in pixels
 * @param height - Canvas height in pixels
 * @returns Normalized coordinates {x: 0-1, y: 0-1}
 */
export function normalizeCoordinates(
  x: number,
  y: number,
  width: number,
  height: number
): { x: number; y: number } {
  return {
    x: Math.max(0, Math.min(1, x / width)),
    y: Math.max(0, Math.min(1, y / height)),
  }
}

/**
 * Denormalize coordinates from 0-1 range to pixel space
 * Used when rendering normalized strokes
 *
 * @param x - Normalized X coordinate (0-1)
 * @param y - Normalized Y coordinate (0-1)
 * @param width - Canvas width in pixels
 * @param height - Canvas height in pixels
 * @returns Pixel coordinates
 */
export function denormalizeCoordinates(
  x: number,
  y: number,
  width: number,
  height: number
): { x: number; y: number } {
  return {
    x: x * width,
    y: y * height,
  }
}

/**
 * Get coordinates from mouse event
 *
 * @param event - Mouse event
 * @param canvas - Canvas element
 * @returns Normalized coordinates
 */
export function getMouseCoordinates(
  event: MouseEvent,
  canvas: HTMLCanvasElement
): { x: number; y: number } {
  const rect = canvas.getBoundingClientRect()
  const x = event.clientX - rect.left
  const y = event.clientY - rect.top

  return normalizeCoordinates(x, y, rect.width, rect.height)
}

/**
 * Get coordinates from touch event
 * Always uses the first touch point
 *
 * @param event - Touch event
 * @param canvas - Canvas element
 * @returns Normalized coordinates or null if no touches
 */
export function getTouchCoordinates(
  event: TouchEvent,
  canvas: HTMLCanvasElement
): { x: number; y: number } | null {
  if (event.touches.length === 0) return null

  const touch = event.touches[0]
  const rect = canvas.getBoundingClientRect()
  const x = touch.clientX - rect.left
  const y = touch.clientY - rect.top

  return normalizeCoordinates(x, y, rect.width, rect.height)
}

/**
 * Render a single stroke on the canvas
 * Uses quadratic curves for smooth lines
 *
 * @param ctx - The 2D rendering context
 * @param stroke - The stroke to render
 * @param width - Canvas display width (CSS pixels)
 * @param height - Canvas display height (CSS pixels)
 */
export function renderStroke(
  ctx: CanvasRenderingContext2D,
  stroke: Stroke,
  width: number,
  height: number
): void {
  if (stroke.points.length === 0) return

  // Configure stroke style
  ctx.strokeStyle = stroke.color
  ctx.lineWidth = stroke.size
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  ctx.beginPath()

  // Denormalize first point
  const firstPoint = denormalizeCoordinates(
    stroke.points[0].x,
    stroke.points[0].y,
    width,
    height
  )

  ctx.moveTo(firstPoint.x, firstPoint.y)

  if (stroke.points.length === 1) {
    // Single point - draw a dot
    ctx.arc(firstPoint.x, firstPoint.y, stroke.size / 2, 0, Math.PI * 2)
    ctx.fillStyle = stroke.color
    ctx.fill()
    return
  }

  // Draw smooth lines using quadratic curves
  for (let i = 1; i < stroke.points.length; i++) {
    const currentPoint = denormalizeCoordinates(
      stroke.points[i].x,
      stroke.points[i].y,
      width,
      height
    )

    if (i === stroke.points.length - 1) {
      // Last point - draw straight line
      ctx.lineTo(currentPoint.x, currentPoint.y)
    } else {
      // Use quadratic curve for smoothness
      const nextPoint = denormalizeCoordinates(
        stroke.points[i + 1].x,
        stroke.points[i + 1].y,
        width,
        height
      )

      // Calculate control point (midpoint)
      const controlX = (currentPoint.x + nextPoint.x) / 2
      const controlY = (currentPoint.y + nextPoint.y) / 2

      ctx.quadraticCurveTo(currentPoint.x, currentPoint.y, controlX, controlY)
    }
  }

  ctx.stroke()
}

/**
 * Render all strokes on the canvas
 * Optimized for rendering multiple strokes efficiently
 *
 * @param ctx - The 2D rendering context
 * @param canvas - The canvas element
 * @param strokes - Array of strokes to render
 */
export function renderAllStrokes(
  ctx: CanvasRenderingContext2D,
  canvas: HTMLCanvasElement,
  strokes: Stroke[]
): void {
  // Clear canvas
  clearCanvas(ctx, canvas)

  // Get display dimensions
  const rect = canvas.getBoundingClientRect()

  // Render each stroke
  strokes.forEach((stroke) => {
    renderStroke(ctx, stroke, rect.width, rect.height)
  })
}

/**
 * Optimize stroke by reducing point density
 * Removes points that are very close together (< minDistance)
 *
 * @param points - Array of normalized points
 * @param minDistance - Minimum distance between points (normalized)
 * @returns Optimized point array
 */
export function optimizeStrokePoints(
  points: { x: number; y: number }[],
  minDistance = 0.002
): { x: number; y: number }[] {
  if (points.length <= 2) return points

  const optimized: { x: number; y: number }[] = [points[0]]

  for (let i = 1; i < points.length - 1; i++) {
    const lastPoint = optimized[optimized.length - 1]
    const currentPoint = points[i]

    const distance = Math.sqrt(
      Math.pow(currentPoint.x - lastPoint.x, 2) +
        Math.pow(currentPoint.y - lastPoint.y, 2)
    )

    if (distance >= minDistance) {
      optimized.push(currentPoint)
    }
  }

  // Always include last point
  optimized.push(points[points.length - 1])

  return optimized
}

/**
 * Capture canvas as base64 image
 * Includes compression for efficient storage
 *
 * @param canvas - The canvas element to capture
 * @param quality - JPEG quality 0-1 (default: 0.9)
 * @returns Base64 encoded image data URL
 */
export function captureCanvasAsBase64(
  canvas: HTMLCanvasElement,
  quality = 0.9
): string {
  try {
    // Use PNG for lossless capture, or JPEG for smaller size
    return canvas.toDataURL('image/png', quality)
  } catch (error) {
    console.error('Failed to capture canvas:', error)
    return ''
  }
}

/**
 * Check if point is within canvas bounds (normalized coordinates)
 *
 * @param x - Normalized X coordinate (0-1)
 * @param y - Normalized Y coordinate (0-1)
 * @returns True if point is within bounds
 */
export function isPointInBounds(x: number, y: number): boolean {
  return x >= 0 && x <= 1 && y >= 0 && y <= 1
}

/**
 * Calculate distance between two points (normalized coordinates)
 *
 * @param p1 - First point
 * @param p2 - Second point
 * @returns Distance
 */
export function calculateDistance(
  p1: { x: number; y: number },
  p2: { x: number; y: number }
): number {
  return Math.sqrt(Math.pow(p2.x - p1.x, 2) + Math.pow(p2.y - p1.y, 2))
}
