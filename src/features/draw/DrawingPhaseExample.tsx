/**
 * DrawingPhaseExample Component
 *
 * Example implementation showing how to integrate:
 * - DrawingCanvas
 * - DrawingToolbar
 * - useDrawingSync
 * - Drawing store
 *
 * This demonstrates the complete drawing phase implementation.
 * Use this as a reference when building the actual DrawingPhase component.
 */

import { useState } from 'react'
import { DrawingCanvas } from './DrawingCanvas'
import { DrawingToolbar, BRUSH_SIZES } from './DrawingToolbar'
import { useDrawingSync } from './useDrawingSync'
import { useDrawingStore } from '../../stores/drawingStore'
import type { Stroke } from '../../types'

export interface DrawingPhaseExampleProps {
  /**
   * Room code
   */
  roomCode: string

  /**
   * Current round number
   */
  roundNumber: number

  /**
   * Player's assigned color
   */
  playerColor: string

  /**
   * Player ID
   */
  playerId: string

  /**
   * Drawer ID for this round
   */
  drawerId: string

  /**
   * Time remaining in seconds
   */
  timeRemaining?: number

  /**
   * Callback when drawing is complete
   */
  onComplete?: (imageData: string) => void
}

/**
 * Example Drawing Phase Component
 */
export function DrawingPhaseExample({
  roomCode,
  roundNumber,
  playerColor,
  playerId,
  drawerId,
  timeRemaining,
  onComplete,
}: DrawingPhaseExampleProps) {
  const [brushSize, setBrushSize] = useState<number>(BRUSH_SIZES.medium)

  // Check if current player is the drawer
  const isDrawer = playerId === drawerId

  // Get drawing store actions
  const undoLastStroke = useDrawingStore((state) => state.undoLastStroke)
  const clearCanvas = useDrawingStore((state) => state.clearCanvas)
  const canUndo = useDrawingStore((state) => state.canUndo)
  const getCanvasAsImage = useDrawingStore((state) => state.getCanvasAsImage)

  // Setup Firebase sync
  const { isConnected, syncNow, clearRemote } = useDrawingSync({
    roomCode,
    roundNumber,
    enabled: true,
    isDrawer,
    onError: (error) => {
      console.error('Drawing sync error:', error)
      // TODO: Show error toast to user
    },
    onConnectionChange: (connected) => {
      console.log('Drawing sync connection:', connected)
      // TODO: Show connection indicator
    },
  })

  /**
   * Handle stroke completion
   * This is called after each stroke is finished
   */
  const handleStrokeComplete = (stroke: Stroke) => {
    console.log('Stroke completed:', stroke.points.length, 'points')

    // Stroke is automatically synced via useDrawingSync
    // No manual action needed here
  }

  /**
   * Handle brush size change
   */
  const handleBrushSizeChange = (size: number) => {
    setBrushSize(size as typeof BRUSH_SIZES[keyof typeof BRUSH_SIZES])
  }

  /**
   * Handle undo
   */
  const handleUndo = () => {
    undoLastStroke()
    // Sync updated strokes to Firebase
    syncNow()
  }

  /**
   * Handle clear canvas
   */
  const handleClear = async () => {
    clearCanvas()
    // Clear remote drawing data
    await clearRemote()
  }

  /**
   * Handle submit drawing
   */
  const handleSubmit = () => {
    // Get canvas reference from store
    const canvas = document.querySelector('canvas') as HTMLCanvasElement
    if (canvas) {
      const imageData = getCanvasAsImage(canvas)
      onComplete?.(imageData)
    }
  }

  return (
    <div className="drawing-phase-container h-screen flex flex-col">
      {/* Header */}
      <div className="drawing-header p-4 border-b">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold">
              {isDrawer ? 'Draw the prompt!' : 'Watch the artist at work...'}
            </h2>
            {timeRemaining !== undefined && (
              <p className="text-sm text-muted-foreground">
                Time remaining: {Math.floor(timeRemaining / 60)}:
                {(timeRemaining % 60).toString().padStart(2, '0')}
              </p>
            )}
          </div>

          {/* Connection indicator */}
          <div className="flex items-center gap-2">
            <div
              className={`w-2 h-2 rounded-full ${
                isConnected ? 'bg-green-500' : 'bg-red-500'
              }`}
            />
            <span className="text-sm">
              {isConnected ? 'Connected' : 'Disconnected'}
            </span>
          </div>
        </div>
      </div>

      {/* Toolbar (only for drawer) */}
      {isDrawer && (
        <div className="drawing-toolbar-container p-4 border-b">
          <DrawingToolbar
            onBrushSizeChange={handleBrushSizeChange}
            onUndo={handleUndo}
            onClear={handleClear}
            currentBrushSize={brushSize}
            canUndo={canUndo}
            disabled={!isDrawer}
          />
        </div>
      )}

      {/* Canvas */}
      <div className="drawing-canvas-container flex-1 relative bg-white">
        <DrawingCanvas
          color={playerColor}
          brushSize={brushSize}
          disabled={!isDrawer}
          onStrokeComplete={handleStrokeComplete}
        />
      </div>

      {/* Footer (only for drawer) */}
      {isDrawer && (
        <div className="drawing-footer p-4 border-t">
          <button
            onClick={handleSubmit}
            className="w-full bg-primary text-primary-foreground px-6 py-3 rounded-lg font-medium hover:bg-primary/90 transition-colors"
          >
            Submit Drawing
          </button>
        </div>
      )}
    </div>
  )
}
