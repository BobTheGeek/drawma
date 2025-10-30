/**
 * Submitting Phase Component - Multi-Player Carousel Submission
 *
 * Players navigate through ALL drawings (except their own) and submit fake answers for each.
 *
 * Features:
 * - Carousel to view all other players' drawings
 * - Submit fake answer for each drawing individually
 * - Progress tracker showing X/Y submissions complete
 * - Navigation between drawings
 * - Timer with auto-advance
 */

import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { GameLayout } from '@/components/layout/GameLayout'
import { Timer } from '@/components/ui/timer'
import { PhaseIndicator } from '@/components/ui/phase-indicator'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { DrawingViewer } from '@/features/draw/DrawingViewer'
import { useGameStore } from '@/stores/gameStore'
import { usePlayerStore } from '@/stores/playerStore'
import { useDrawingStore, usePlayerDrawings } from '@/stores/drawingStore'
import { useSubmissionStore, useSubmissionProgress, useHasSubmittedFake } from '@/stores/submissionStore'
import { Send, CheckCircle, Loader2, ChevronLeft, ChevronRight, Pencil } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useSounds } from '@/hooks/useSounds'

export function SubmittingPhase() {
  const [currentDrawingIndex, setCurrentDrawingIndex] = useState(0)
  const [fakeAnswer, setFakeAnswer] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { playSound } = useSounds()

  const roomCode = useGameStore((state) => state.roomCode)
  const currentRound = useGameStore((state) => state.currentRound)
  const settings = useGameStore((state) => state.settings)
  const timer = useGameStore((state) => state.timer)
  const isTimerWarning = useGameStore((state) => state.isTimerWarning)

  const localPlayer = usePlayerStore((state) => state.localPlayer)
  const players = usePlayerStore((state) => state.players)

  const playerDrawings = usePlayerDrawings()
  const loadAllRoundDrawings = useDrawingStore((state) => state.loadAllRoundDrawings)

  const submitFakeAnswer = useSubmissionStore((state) => state.submitFakeAnswer)

  // Get all drawing IDs except my own
  const allDrawingIds = Object.keys(playerDrawings).filter((id) => id !== localPlayer?.id)
  const totalDrawingsToSubmit = allDrawingIds.length
  const currentDrawingId = allDrawingIds[currentDrawingIndex] || null

  // Get current drawing data
  const currentDrawingStrokes = currentDrawingId ? playerDrawings[currentDrawingId] || [] : []
  const currentDrawingPlayer = players.find((p) => p.id === currentDrawingId)

  // Check submission status for current drawing
  const hasSubmittedForCurrent = useHasSubmittedFake(currentDrawingId || '')
  const submissionProgress = useSubmissionProgress(totalDrawingsToSubmit)

  const maxLength = 100

  /**
   * Load all drawings on mount
   */
  useEffect(() => {
    if (roomCode && currentRound && Object.keys(playerDrawings).length === 0) {
      loadAllRoundDrawings(roomCode, currentRound).catch((err) => {
        console.error('Failed to load round drawings:', err)
      })
    }
  }, [roomCode, currentRound, playerDrawings, loadAllRoundDrawings])

  /**
   * Handle submit button click
   */
  const handleSubmit = useCallback(async () => {
    if (!currentDrawingId || !localPlayer || !roomCode || hasSubmittedForCurrent) return
    if (fakeAnswer.trim().length === 0) return

    setIsSubmitting(true)

    try {
      await submitFakeAnswer(
        roomCode,
        currentRound,
        currentDrawingId, // Whose drawing
        localPlayer.id, // Who's submitting
        fakeAnswer.trim()
      )

      // Play success sound
      playSound('answer-submit')

      // Clear input
      setFakeAnswer('')

      // Auto-advance to next drawing if available
      if (currentDrawingIndex < allDrawingIds.length - 1) {
        setTimeout(() => {
          setCurrentDrawingIndex((prev) => prev + 1)
        }, 500)
      }
    } catch (err) {
      console.error('Failed to submit fake answer:', err)
    } finally {
      setIsSubmitting(false)
    }
  }, [
    currentDrawingId,
    localPlayer,
    roomCode,
    hasSubmittedForCurrent,
    fakeAnswer,
    submitFakeAnswer,
    currentRound,
    playSound,
    currentDrawingIndex,
    allDrawingIds.length,
  ])

  /**
   * Handle Enter key in input
   */
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter') {
        handleSubmit()
      }
    },
    [handleSubmit]
  )

  /**
   * Navigate to previous drawing
   */
  const handlePrevious = useCallback(() => {
    if (currentDrawingIndex > 0) {
      setCurrentDrawingIndex((prev) => prev - 1)
      setFakeAnswer('')
    }
  }, [currentDrawingIndex])

  /**
   * Navigate to next drawing
   */
  const handleNext = useCallback(() => {
    if (currentDrawingIndex < allDrawingIds.length - 1) {
      setCurrentDrawingIndex((prev) => prev + 1)
      setFakeAnswer('')
    }
  }, [currentDrawingIndex, allDrawingIds.length])

  const canSubmit = !hasSubmittedForCurrent && timer > 0 && fakeAnswer.trim().length > 0

  return (
    <GameLayout
      maxWidth="2xl"
      header={
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <PhaseIndicator phase="submitting" />
            <Badge variant="outline" className="text-sm font-display">
              Round {currentRound}/{settings.rounds}
            </Badge>
          </div>
          <Timer seconds={timer} totalSeconds={30} />
        </div>
      }
    >
      <div className="space-y-6">
        {/* Instructions */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-2"
        >
          <h2 className="text-3xl md:text-4xl font-bold font-display text-primary">
            Submit Fake Answers!
          </h2>
          <p className="text-lg text-gray-600">
            Write clever fake answers for each drawing to fool other players
          </p>
        </motion.div>

        {/* Progress Tracker */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="p-4 bg-white/90 backdrop-blur-sm">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Pencil className="w-5 h-5 text-primary" />
                  <span className="font-display font-semibold">Submission Progress</span>
                </div>
                <Badge variant="secondary" className="text-lg font-display font-bold">
                  {submissionProgress.submitted}/{submissionProgress.total}
                </Badge>
              </div>
              <Progress value={submissionProgress.percentage} className="h-2" />
            </div>
          </Card>
        </motion.div>

        {/* Drawing Carousel */}
        {currentDrawingId && currentDrawingPlayer ? (
          <AnimatePresence mode="wait">
            <motion.div
              key={currentDrawingId}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.3 }}
              className="space-y-4"
            >
              {/* Drawing Display */}
              <Card className="p-4 bg-white/90 backdrop-blur-sm shadow-xl">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-display font-semibold">
                      {currentDrawingPlayer.name}'s Drawing
                    </h3>
                    <Badge variant="outline">
                      {currentDrawingIndex + 1} of {totalDrawingsToSubmit}
                    </Badge>
                  </div>
                  <div className="relative aspect-video w-full bg-white rounded-lg border-2 border-border overflow-hidden">
                    <DrawingViewer strokes={currentDrawingStrokes} />
                  </div>
                </div>
              </Card>

              {/* Submission Form or Success Message */}
              {!hasSubmittedForCurrent ? (
                <Card
                  className={cn(
                    'p-6 bg-white/90 backdrop-blur-sm shadow-xl',
                    isTimerWarning && 'ring-2 ring-destructive animate-pulse'
                  )}
                >
                  <div className="space-y-4">
                    <Label htmlFor="fake-answer" className="text-lg font-display font-semibold">
                      Your Fake Answer
                    </Label>

                    <div className="space-y-2">
                      <Input
                        id="fake-answer"
                        type="text"
                        placeholder="What do you think this drawing is?"
                        value={fakeAnswer}
                        onChange={(e) => setFakeAnswer(e.target.value.slice(0, maxLength))}
                        onKeyDown={handleKeyDown}
                        disabled={isSubmitting}
                        maxLength={maxLength}
                        className={cn(
                          'h-14 text-lg',
                          isTimerWarning && 'border-destructive focus-visible:ring-destructive'
                        )}
                      />

                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span>Be creative and believable!</span>
                        <span>
                          {fakeAnswer.length}/{maxLength}
                        </span>
                      </div>
                    </div>

                    <Button
                      size="lg"
                      className="w-full h-14 text-lg font-display"
                      onClick={handleSubmit}
                      disabled={!canSubmit || isSubmitting}
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                          Submitting...
                        </>
                      ) : (
                        <>
                          <Send className="w-5 h-5 mr-2" />
                          Submit Answer
                        </>
                      )}
                    </Button>
                  </div>
                </Card>
              ) : (
                <Card className="p-8 bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-500">
                  <div className="text-center space-y-4">
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                    >
                      <CheckCircle className="w-16 h-16 text-green-500 mx-auto" />
                    </motion.div>

                    <div className="space-y-2">
                      <h3 className="text-2xl font-display font-bold text-green-700">
                        Answer Submitted!
                      </h3>
                      <p className="text-gray-600">
                        {currentDrawingIndex < allDrawingIds.length - 1
                          ? 'Move to the next drawing'
                          : 'All submissions complete!'}
                      </p>
                    </div>
                  </div>
                </Card>
              )}
            </motion.div>
          </AnimatePresence>
        ) : (
          <Card className="p-8 bg-white/90 backdrop-blur-sm">
            <div className="text-center text-muted-foreground">
              <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
              <p>Loading drawings...</p>
            </div>
          </Card>
        )}

        {/* Navigation Buttons */}
        {totalDrawingsToSubmit > 1 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="flex items-center justify-between gap-4"
          >
            <Button
              variant="outline"
              size="lg"
              onClick={handlePrevious}
              disabled={currentDrawingIndex === 0}
              className="flex-1"
            >
              <ChevronLeft className="w-5 h-5 mr-2" />
              Previous
            </Button>
            <Button
              variant="outline"
              size="lg"
              onClick={handleNext}
              disabled={currentDrawingIndex >= allDrawingIds.length - 1}
              className="flex-1"
            >
              Next
              <ChevronRight className="w-5 h-5 ml-2" />
            </Button>
          </motion.div>
        )}

        {/* Tip */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-center text-sm text-gray-600"
        >
          <p>Tip: Make your answers believable to fool more players and earn bonus points!</p>
        </motion.div>
      </div>
    </GameLayout>
  )
}
