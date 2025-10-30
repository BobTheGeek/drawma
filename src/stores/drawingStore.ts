import React from 'react'
import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import type { Stroke } from '../types'
import {
  savePlayerStroke,
  clearPlayerDrawing,
  getPlayerDrawing,
  getAllPlayersDrawings,
  subscribeToPlayerDrawing,
} from '../services/realtime'

/**
 * Drawing Store State Interface
 * Manages canvas drawing state and stroke data for multi-player simultaneous drawing
 */
interface DrawingState {
  // Local player's completed strokes
  strokes: Stroke[]

  // Current stroke being drawn by local player
  currentStroke: Stroke | null

  // Drawing settings for local player
  brushSize: number
  brushColor: string

  // UI state
  isDrawing: boolean
  canUndo: boolean
  canRedo: boolean

  // Undo/redo history for local player
  undoStack: Stroke[][]
  redoStack: Stroke[][]

  // Multi-player state
  /**
   * All players' drawings (playerId -> strokes)
   * Used for viewing during submitting/guessing phases
   */
  playerDrawings: Record<string, Stroke[]>

  /**
   * Which player's drawing is currently being viewed
   * Null when viewing own drawing or in drawing phase
   */
  currentViewingPlayerId: string | null
}

/**
 * Drawing Store Actions Interface
 */
interface DrawingActions {
  /**
   * Start a new stroke at the given position
   * @param x - X coordinate (0-1 normalized)
   * @param y - Y coordinate (0-1 normalized)
   */
  startStroke: (x: number, y: number) => void

  /**
   * Add a point to the current stroke
   * @param x - X coordinate (0-1 normalized)
   * @param y - Y coordinate (0-1 normalized)
   */
  addPoint: (x: number, y: number) => void

  /**
   * End the current stroke and save it
   */
  endStroke: () => void

  /**
   * Undo the last stroke
   */
  undoLastStroke: () => void

  /**
   * Redo the last undone stroke
   */
  redoStroke: () => void

  /**
   * Clear the entire canvas
   */
  clearCanvas: () => void

  /**
   * Set the brush size
   * @param size - Brush size in pixels (1-50)
   */
  setBrushSize: (size: number) => void

  /**
   * Set the brush color
   * @param color - Hex color code
   */
  setBrushColor: (color: string) => void

  /**
   * Load strokes from Firebase (for viewers)
   * @param strokes - Array of strokes
   */
  loadStrokes: (strokes: Stroke[]) => void

  /**
   * Add a single stroke (from Firebase sync)
   * @param stroke - The stroke to add
   */
  addStroke: (stroke: Stroke) => void

  /**
   * Get canvas as base64 image
   * Requires a canvas element reference
   * @param canvas - HTMLCanvasElement reference
   * @returns Base64 encoded image data
   */
  getCanvasAsImage: (canvas: HTMLCanvasElement) => string

  /**
   * Save stroke to Firebase for specific player
   * @param roomCode - The room code
   * @param roundNumber - Current round number
   * @param playerId - The player ID
   */
  saveStroke: (roomCode: string, roundNumber: number, playerId: string) => Promise<void>

  /**
   * Load a specific player's drawing from Firebase
   * @param roomCode - The room code
   * @param roundNumber - Round number
   * @param playerId - The player ID
   */
  loadDrawing: (roomCode: string, roundNumber: number, playerId: string) => Promise<void>

  /**
   * Load all players' drawings for a round
   * @param roomCode - The room code
   * @param roundNumber - Round number
   */
  loadAllRoundDrawings: (roomCode: string, roundNumber: number) => Promise<void>

  /**
   * Set which player's drawing is being viewed
   * @param playerId - The player ID to view, or null for own drawing
   */
  setViewingPlayer: (playerId: string | null) => void

  /**
   * Get strokes for the currently viewed player
   * @returns The strokes for the viewing player
   */
  getViewingStrokes: () => Stroke[]

  /**
   * Clear local player's drawing only
   * @param roomCode - The room code
   * @param roundNumber - Round number
   * @param playerId - The player ID
   */
  clearDrawing: (roomCode: string, roundNumber: number, playerId: string) => Promise<void>

  /**
   * Subscribe to a specific player's drawing updates
   * @param roomCode - The room code
   * @param roundNumber - Round number
   * @param playerId - The player ID
   */
  subscribeToPlayerDrawing: (
    roomCode: string,
    roundNumber: number,
    playerId: string
  ) => () => void

  /**
   * Reset drawing store to initial state
   */
  reset: () => void
}

/**
 * Combined Drawing Store Type
 */
type DrawingStore = DrawingState & DrawingActions

/**
 * Initial state
 */
const initialState: DrawingState = {
  strokes: [],
  currentStroke: null,
  brushSize: 4,
  brushColor: '#000000',
  isDrawing: false,
  canUndo: false,
  canRedo: false,
  undoStack: [],
  redoStack: [],
  playerDrawings: {},
  currentViewingPlayerId: null,
}

/**
 * Debounce helper for stroke point batching
 * Reduces Firebase writes during rapid drawing
 */
let strokePointBuffer: { x: number; y: number }[] = []
let strokeDebounceTimer: NodeJS.Timeout | null = null

const STROKE_DEBOUNCE_MS = 50 // Batch points every 50ms

/**
 * Main Drawing Store
 * Manages canvas drawing operations and stroke synchronization
 *
 * Features:
 * - Normalized coordinates (0-1) for resolution independence
 * - Undo/redo functionality with history stacks
 * - Stroke batching for performance
 * - Real-time stroke synchronization
 *
 * Integration Notes:
 * - Strokes should be synced to Firebase Realtime DB
 * - Use debouncing for stroke points during active drawing
 * - Final stroke is written atomically on endStroke()
 * - Coordinate normalization: x = mouseX / canvasWidth
 */
export const useDrawingStore = create<DrawingStore>()(
  devtools(
    (set, get) => ({
      ...initialState,

      startStroke: (x: number, y: number) => {
        const { brushColor, brushSize } = get()

        const newStroke: Stroke = {
          points: [{ x, y }],
          color: brushColor,
          size: brushSize,
        }

        set({
          currentStroke: newStroke,
          isDrawing: true,
        }, false, 'drawing/startStroke')

        // Clear redo stack when starting new stroke
        set({ redoStack: [] }, false, 'drawing/clearRedo')
      },

      addPoint: (x: number, y: number) => {
        const { currentStroke, isDrawing } = get()

        if (!isDrawing || !currentStroke) return

        // Add point to current stroke
        const updatedStroke = {
          ...currentStroke,
          points: [...currentStroke.points, { x, y }],
        }

        set({
          currentStroke: updatedStroke,
        }, false, 'drawing/addPoint')

        // Buffer point for debounced Firebase sync
        strokePointBuffer.push({ x, y })

        // Debounce Firebase updates during active drawing
        if (strokeDebounceTimer) {
          clearTimeout(strokeDebounceTimer)
        }

        strokeDebounceTimer = setTimeout(() => {
          // TODO: Sync buffered points to Firebase
          // await firebaseService.syncStrokePoints(roomCode, roundNumber, strokePointBuffer)
          strokePointBuffer = []
        }, STROKE_DEBOUNCE_MS)
      },

      endStroke: () => {
        const { currentStroke, strokes, undoStack } = get()

        if (!currentStroke) return

        // Clear any pending debounce
        if (strokeDebounceTimer) {
          clearTimeout(strokeDebounceTimer)
          strokeDebounceTimer = null
        }

        // Add to strokes array
        const updatedStrokes = [...strokes, currentStroke]

        // Save current state to undo stack
        const newUndoStack = [...undoStack, strokes]

        set({
          strokes: updatedStrokes,
          currentStroke: null,
          isDrawing: false,
          canUndo: true,
          undoStack: newUndoStack,
        }, false, 'drawing/endStroke')

        // TODO: Write final stroke to Firebase
        // await firebaseService.saveStroke(roomCode, roundNumber, currentStroke)

        // Clear buffer
        strokePointBuffer = []
      },

      undoLastStroke: () => {
        const { strokes, undoStack, redoStack } = get()

        if (undoStack.length === 0) return

        // Pop last state from undo stack
        const previousStrokes = undoStack[undoStack.length - 1]
        const newUndoStack = undoStack.slice(0, -1)

        // Push current state to redo stack
        const newRedoStack = [...redoStack, strokes]

        set({
          strokes: previousStrokes,
          undoStack: newUndoStack,
          redoStack: newRedoStack,
          canUndo: newUndoStack.length > 0,
          canRedo: true,
        }, false, 'drawing/undo')

        // TODO: Sync undo to Firebase
        // await firebaseService.updateStrokes(roomCode, roundNumber, previousStrokes)
      },

      redoStroke: () => {
        const { strokes, undoStack, redoStack } = get()

        if (redoStack.length === 0) return

        // Pop last state from redo stack
        const nextStrokes = redoStack[redoStack.length - 1]
        const newRedoStack = redoStack.slice(0, -1)

        // Push current state to undo stack
        const newUndoStack = [...undoStack, strokes]

        set({
          strokes: nextStrokes,
          undoStack: newUndoStack,
          redoStack: newRedoStack,
          canUndo: true,
          canRedo: newRedoStack.length > 0,
        }, false, 'drawing/redo')

        // TODO: Sync redo to Firebase
        // await firebaseService.updateStrokes(roomCode, roundNumber, nextStrokes)
      },

      clearCanvas: () => {
        const { strokes, undoStack } = get()

        // Save current state to undo stack before clearing
        const newUndoStack = [...undoStack, strokes]

        set({
          strokes: [],
          currentStroke: null,
          isDrawing: false,
          undoStack: newUndoStack,
          redoStack: [], // Clear redo on explicit clear
          canUndo: true,
          canRedo: false,
        }, false, 'drawing/clear')

        // TODO: Sync clear to Firebase
        // await firebaseService.clearDrawing(roomCode, roundNumber)
      },

      setBrushSize: (size: number) => {
        // Clamp size between 1 and 50
        const clampedSize = Math.max(1, Math.min(50, size))

        set({
          brushSize: clampedSize,
        }, false, 'drawing/setBrushSize')
      },

      setBrushColor: (color: string) => {
        set({
          brushColor: color,
        }, false, 'drawing/setBrushColor')
      },

      loadStrokes: (strokes: Stroke[]) => {
        set({
          strokes,
          canUndo: false,
          canRedo: false,
          undoStack: [],
          redoStack: [],
        }, false, 'drawing/loadStrokes')
      },

      addStroke: (stroke: Stroke) => {
        const { strokes } = get()

        set({
          strokes: [...strokes, stroke],
        }, false, 'drawing/addStroke')
      },

      getCanvasAsImage: (canvas: HTMLCanvasElement) => {
        try {
          // Convert canvas to base64 image
          return canvas.toDataURL('image/png')
        } catch (error) {
          console.error('Failed to convert canvas to image:', error)
          return ''
        }
      },

      saveStroke: async (roomCode: string, roundNumber: number, playerId: string) => {
        const { currentStroke } = get()

        if (!currentStroke) {
          console.warn('No current stroke to save')
          return
        }

        try {
          await savePlayerStroke(roomCode, roundNumber, playerId, currentStroke)
        } catch (error) {
          console.error('Failed to save stroke to Firebase:', error)
          throw error
        }
      },

      loadDrawing: async (roomCode: string, roundNumber: number, playerId: string) => {
        try {
          const strokes = await getPlayerDrawing(roomCode, roundNumber, playerId)

          if (strokes) {
            set({
              playerDrawings: {
                ...get().playerDrawings,
                [playerId]: strokes,
              },
            }, false, 'drawing/loadDrawing')
          }
        } catch (error) {
          console.error('Failed to load player drawing:', error)
          throw error
        }
      },

      loadAllRoundDrawings: async (roomCode: string, roundNumber: number) => {
        try {
          const playerDrawings = await getAllPlayersDrawings(roomCode, roundNumber)

          set({
            playerDrawings,
          }, false, 'drawing/loadAllRoundDrawings')
        } catch (error) {
          console.error('Failed to load all round drawings:', error)
          throw error
        }
      },

      setViewingPlayer: (playerId: string | null) => {
        set({
          currentViewingPlayerId: playerId,
        }, false, 'drawing/setViewingPlayer')
      },

      getViewingStrokes: () => {
        const { currentViewingPlayerId, playerDrawings, strokes } = get()

        if (!currentViewingPlayerId) {
          // Viewing own drawing
          return strokes
        }

        // Viewing another player's drawing
        return playerDrawings[currentViewingPlayerId] || []
      },

      clearDrawing: async (roomCode: string, roundNumber: number, playerId: string) => {
        const { strokes, undoStack } = get()

        // Save current state to undo stack before clearing
        const newUndoStack = [...undoStack, strokes]

        set({
          strokes: [],
          currentStroke: null,
          isDrawing: false,
          undoStack: newUndoStack,
          redoStack: [], // Clear redo on explicit clear
          canUndo: true,
          canRedo: false,
        }, false, 'drawing/clear')

        // Clear in Firebase
        try {
          await clearPlayerDrawing(roomCode, roundNumber, playerId)
        } catch (error) {
          console.error('Failed to clear drawing in Firebase:', error)
          throw error
        }
      },

      subscribeToPlayerDrawing: (
        roomCode: string,
        roundNumber: number,
        playerId: string
      ) => {
        const unsubscribe = subscribeToPlayerDrawing(
          roomCode,
          roundNumber,
          playerId,
          (strokes) => {
            if (strokes) {
              set({
                playerDrawings: {
                  ...get().playerDrawings,
                  [playerId]: strokes,
                },
              }, false, 'drawing/subscribeUpdate')
            }
          }
        )

        return unsubscribe
      },

      reset: () => {
        // Clear any pending timers
        if (strokeDebounceTimer) {
          clearTimeout(strokeDebounceTimer)
          strokeDebounceTimer = null
        }

        strokePointBuffer = []

        set(initialState, false, 'drawing/reset')
      },
    }),
    { name: 'DrawingStore' }
  )
)

/**
 * Selector hooks for optimal performance
 */

/** Get all strokes (for rendering) */
export const useStrokes = () => useDrawingStore((state) => state.strokes)

/** Get current stroke being drawn */
export const useCurrentStroke = () => useDrawingStore((state) => state.currentStroke)

/** Get brush settings */
export const useBrushSettings = () =>
  useDrawingStore((state) => ({
    size: state.brushSize,
    color: state.brushColor,
  }))

/** Get drawing state */
export const useIsDrawing = () => useDrawingStore((state) => state.isDrawing)

/** Get undo/redo availability */
export const useDrawingHistory = () =>
  useDrawingStore((state) => ({
    canUndo: state.canUndo,
    canRedo: state.canRedo,
  }))

/** Get all strokes including current (for real-time preview) */
export const useAllStrokes = () => {
  // Select both strokes and currentStroke separately to track changes properly
  const strokes = useDrawingStore((state) => state.strokes)
  const currentStroke = useDrawingStore((state) => state.currentStroke)

  // Compute the combined array only when dependencies change
  // This ensures stable reference unless actual data changes
  const allStrokes = React.useMemo(() => {
    const result = [...strokes]
    if (currentStroke) {
      result.push(currentStroke)
    }
    return result
  }, [strokes, currentStroke])

  return allStrokes
}

/** Get all players' drawings */
export const usePlayerDrawings = () => useDrawingStore((state) => state.playerDrawings)

/** Get currently viewing player ID */
export const useCurrentViewingPlayerId = () =>
  useDrawingStore((state) => state.currentViewingPlayerId)

/**
 * Get a specific player's drawing strokes
 * @param playerId - The player ID
 */
export const usePlayerDrawing = (playerId: string) =>
  useDrawingStore((state) => state.playerDrawings[playerId] || [])

/** Get strokes for currently viewed player */
export const useViewingStrokes = () => useDrawingStore((state) => state.getViewingStrokes())
