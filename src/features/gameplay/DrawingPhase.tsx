/**
 * Drawing Phase Component - Multi-Player Simultaneous Drawing
 *
 * ALL players draw at the same time with unique prompts.
 *
 * Features:
 * - Every player gets a unique prompt and draws simultaneously
 * - Auto-save strokes to Firebase per player
 * - Timer countdown with auto-advance
 * - Phase indicator and progress
 */

import { useState, useCallback, useEffect } from 'react'
import { motion } from 'framer-motion'
import { GameLayout } from '@/components/layout/GameLayout'
import { Timer } from '@/components/ui/timer'
import { PhaseIndicator } from '@/components/ui/phase-indicator'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { DrawingCanvas } from '@/features/draw/DrawingCanvas'
import { DrawingToolbar, BRUSH_SIZES } from '@/features/draw/DrawingToolbar'
import { useGameStore, usePlayerPrompt } from '@/stores/gameStore'
import { usePlayerStore } from '@/stores/playerStore'
import { useDrawingStore } from '@/stores/drawingStore'
import { Pencil } from 'lucide-react'
import type { Stroke } from '@/types'

export function DrawingPhase() {
  const [brushSize, setBrushSize] = useState<number>(BRUSH_SIZES.medium)

  const roomCode = useGameStore((state) => state.roomCode)
  const currentRound = useGameStore((state) => state.currentRound)
  const settings = useGameStore((state) => state.settings)
  const timer = useGameStore((state) => state.timer)

  const localPlayer = usePlayerStore((state) => state.localPlayer)

  // Get my unique prompt
  const myPrompt = usePlayerPrompt(localPlayer?.id || '')

  const strokes = useDrawingStore((state) => state.strokes)
  const undoLastStroke = useDrawingStore((state) => state.undoLastStroke)
  const clearDrawing = useDrawingStore((state) => state.clearDrawing)
  const canUndo = useDrawingStore((state) => state.canUndo)
  const saveStroke = useDrawingStore((state) => state.saveStroke)
  const endStroke = useDrawingStore((state) => state.endStroke)

  const playerColor = localPlayer?.color || '#FF6B6B'

  /**
   * Handle stroke completion from canvas
   * Saves both locally and to Firebase
   */
  const handleStrokeComplete = useCallback(
    async (_stroke: Stroke) => {
      // End stroke locally (adds to strokes array)
      endStroke()

      // Save to Firebase for this player
      if (roomCode && localPlayer?.id) {
        try {
          await saveStroke(roomCode, currentRound, localPlayer.id)
        } catch (error) {
          console.error('Failed to save stroke to Firebase:', error)
        }
      }
    },
    [endStroke, saveStroke, roomCode, currentRound, localPlayer?.id]
  )

  /**
   * Handle undo with Firebase sync
   */
  const handleUndo = useCallback(async () => {
    undoLastStroke()

    // TODO: Sync undo to Firebase
    // The undo operation should update the player's drawing in Firebase
    // This might require a full drawing sync rather than incremental strokes
  }, [undoLastStroke])

  /**
   * Handle clear canvas with Firebase sync
   */
  const handleClear = useCallback(async () => {
    if (roomCode && localPlayer?.id) {
      try {
        await clearDrawing(roomCode, currentRound, localPlayer.id)
      } catch (error) {
        console.error('Failed to clear drawing in Firebase:', error)
      }
    }
  }, [clearDrawing, roomCode, currentRound, localPlayer?.id])

  /**
   * Auto-submit when timer reaches 0
   */
  useEffect(() => {
    if (timer === 0) {
      console.log('Drawing phase timer expired, auto-submitting all drawings')
      // The gameStore will handle phase transition
    }
  }, [timer])

  return (
    <GameLayout
      maxWidth="2xl"
      header={
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <PhaseIndicator phase="drawing" />
            <Badge variant="outline" className="text-sm font-display">
              Round {currentRound}/{settings.rounds}
            </Badge>
          </div>
          <Timer seconds={timer} totalSeconds={settings.drawTime} />
        </div>
      }
    >
      <div className="space-y-6">
        {/* Prompt Display */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <Card className="inline-block px-8 py-4 bg-gradient-to-br from-primary/10 to-accent/10 border-2 border-primary/20">
            <div className="flex items-center gap-3">
              <Pencil className="w-6 h-6 text-primary" />
              <div className="text-left">
                <p className="text-sm text-muted-foreground font-medium">Your Prompt:</p>
                <p className="text-3xl font-display font-bold text-primary">
                  {myPrompt || 'Loading...'}
                </p>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Canvas Section */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="space-y-4"
        >
          <Card className="p-4 bg-white/90 backdrop-blur-sm shadow-2xl">
            <div className="space-y-4">
              {/* Canvas */}
              <div className="relative aspect-video w-full bg-white rounded-lg border-2 border-border overflow-hidden">
                <DrawingCanvas
                  color={playerColor}
                  brushSize={brushSize}
                  onStrokeComplete={handleStrokeComplete}
                />
              </div>

              {/* Toolbar */}
              <DrawingToolbar
                onBrushSizeChange={setBrushSize}
                onUndo={handleUndo}
                onClear={handleClear}
                currentBrushSize={brushSize}
                canUndo={canUndo}
              />
            </div>
          </Card>
        </motion.div>

        {/* Instructions */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-center text-sm text-gray-600"
        >
          <p className="font-medium">Everyone is drawing at the same time!</p>
          <p className="text-xs text-muted-foreground">
            Your drawing will be submitted automatically when time runs out.
          </p>
        </motion.div>

        {/* Progress Indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-center"
        >
          <Badge variant="secondary" className="text-sm">
            {strokes.length} stroke{strokes.length !== 1 ? 's' : ''} drawn
          </Badge>
        </motion.div>
      </div>
    </GameLayout>
  )
}
