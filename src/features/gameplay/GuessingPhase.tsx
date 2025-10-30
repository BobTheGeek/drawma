/**
 * Guessing Phase Component - Multi-Player Carousel Guessing
 *
 * Players navigate through ALL drawings and guess the correct prompt for each.
 *
 * Features:
 * - Carousel to view all drawings (including own drawing)
 * - Guess the correct prompt from mixed answers (real + fake)
 * - Progress tracker showing X/Y guesses complete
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
import { Badge } from '@/components/ui/badge'
import { AnswerCard } from '@/components/ui/answer-card'
import { DrawingViewer } from '@/features/draw/DrawingViewer'
import { useGameStore, useRoundPrompts } from '@/stores/gameStore'
import { usePlayerStore } from '@/stores/playerStore'
import { useDrawingStore, usePlayerDrawings } from '@/stores/drawingStore'
import {
  useSubmissionStore,
  useGuessProgress,
  useHasSubmittedGuess,
  useCurrentDrawingAnswers,
} from '@/stores/submissionStore'
import { CheckCircle, ChevronLeft, ChevronRight, Target, Loader2 } from 'lucide-react'

export function GuessingPhase() {
  const [currentDrawingIndex, setCurrentDrawingIndex] = useState(0)

  const roomCode = useGameStore((state) => state.roomCode)
  const currentRound = useGameStore((state) => state.currentRound)
  const settings = useGameStore((state) => state.settings)
  const timer = useGameStore((state) => state.timer)
  const isTimerWarning = useGameStore((state) => state.isTimerWarning)
  const roundPrompts = useRoundPrompts()

  const localPlayer = usePlayerStore((state) => state.localPlayer)
  const players = usePlayerStore((state) => state.players)

  const playerDrawings = usePlayerDrawings()
  const loadAllRoundDrawings = useDrawingStore((state) => state.loadAllRoundDrawings)

  const submitGuess = useSubmissionStore((state) => state.submitGuess)
  const prepareAnswersForDrawing = useSubmissionStore((state) => state.prepareAnswersForDrawing)
  const loadFakeAnswersForDrawing = useSubmissionStore((state) => state.loadFakeAnswersForDrawing)
  const selectedAnswer = useSubmissionStore((state) => state.selectedAnswer)
  const setSelectedAnswer = useSubmissionStore((state) => state.setSelectedAnswer)

  // Get all drawing IDs (exclude my own for guessing, but include for viewing)
  const allDrawingIds = Object.keys(playerDrawings).filter((id) => id !== localPlayer?.id)
  const totalDrawingsToGuess = allDrawingIds.length
  const currentDrawingId = allDrawingIds[currentDrawingIndex] || null

  // Get current drawing data
  const currentDrawingStrokes = currentDrawingId ? playerDrawings[currentDrawingId] || [] : []
  const currentDrawingPlayer = players.find((p) => p.id === currentDrawingId)
  const currentDrawingPrompt = currentDrawingId ? roundPrompts[currentDrawingId] : null

  // Check submission status for current drawing
  const hasGuessedForCurrent = useHasSubmittedGuess(currentDrawingId || '')
  const guessProgress = useGuessProgress(totalDrawingsToGuess)

  // Get prepared answers for current drawing
  const currentDrawingAnswers = useCurrentDrawingAnswers()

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
   * Load fake answers and prepare mixed answers for current drawing
   */
  useEffect(() => {
    if (currentDrawingId && currentDrawingPrompt && roomCode) {
      // Load fake answers for this drawing from Firebase
      loadFakeAnswersForDrawing(roomCode, currentRound, currentDrawingId)
        .then(() => {
          // Prepare mixed answers (real + fake, shuffled)
          prepareAnswersForDrawing(currentDrawingId, currentDrawingPrompt)
        })
        .catch((err) => {
          console.error('Failed to load fake answers:', err)
        })
    }
  }, [
    currentDrawingId,
    currentDrawingPrompt,
    roomCode,
    currentRound,
    loadFakeAnswersForDrawing,
    prepareAnswersForDrawing,
  ])

  /**
   * Handle answer selection and immediate submission
   */
  const handleSelectAnswer = useCallback(
    async (answerId: string) => {
      if (!currentDrawingId || !localPlayer || !roomCode || hasGuessedForCurrent) return

      // Set selection
      setSelectedAnswer(answerId)

      // Submit immediately
      try {
        await submitGuess(
          roomCode,
          currentRound,
          currentDrawingId, // Whose drawing
          localPlayer.id, // Who's guessing
          answerId // Answer ID
        )

        // Auto-advance to next drawing after delay
        if (currentDrawingIndex < allDrawingIds.length - 1) {
          setTimeout(() => {
            setCurrentDrawingIndex((prev) => prev + 1)
            setSelectedAnswer(null)
          }, 1500)
        }
      } catch (err) {
        console.error('Failed to submit guess:', err)
      }
    },
    [
      currentDrawingId,
      localPlayer,
      roomCode,
      hasGuessedForCurrent,
      setSelectedAnswer,
      submitGuess,
      currentRound,
      currentDrawingIndex,
      allDrawingIds.length,
    ]
  )

  /**
   * Navigate to previous drawing
   */
  const handlePrevious = useCallback(() => {
    if (currentDrawingIndex > 0) {
      setCurrentDrawingIndex((prev) => prev - 1)
      setSelectedAnswer(null)
    }
  }, [currentDrawingIndex, setSelectedAnswer])

  /**
   * Navigate to next drawing
   */
  const handleNext = useCallback(() => {
    if (currentDrawingIndex < allDrawingIds.length - 1) {
      setCurrentDrawingIndex((prev) => prev + 1)
      setSelectedAnswer(null)
    }
  }, [currentDrawingIndex, allDrawingIds.length, setSelectedAnswer])

  return (
    <GameLayout
      maxWidth="2xl"
      header={
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <PhaseIndicator phase="guessing" />
            <Badge variant="outline" className="text-sm font-display">
              Round {currentRound}/{settings.rounds}
            </Badge>
          </div>
          <Timer seconds={timer} totalSeconds={settings.guessTime} />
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
            What was it?
          </h2>
          <p className="text-lg text-gray-600">Guess the correct prompt for each drawing!</p>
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
                  <Target className="w-5 h-5 text-primary" />
                  <span className="font-display font-semibold">Guessing Progress</span>
                </div>
                <Badge variant="secondary" className="text-lg font-display font-bold">
                  {guessProgress.submitted}/{guessProgress.total}
                </Badge>
              </div>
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
                      {currentDrawingIndex + 1} of {totalDrawingsToGuess}
                    </Badge>
                  </div>
                  <div className="relative aspect-video w-full bg-white rounded-lg border-2 border-border overflow-hidden">
                    <DrawingViewer strokes={currentDrawingStrokes} />
                  </div>
                </div>
              </Card>

              {/* Answers Grid or Success Message */}
              {!hasGuessedForCurrent ? (
                <>
                  <div className="flex items-center justify-center gap-2">
                    <Target className="w-5 h-5 text-primary" />
                    <h3 className="text-xl font-display font-semibold">Choose Your Answer</h3>
                  </div>

                  {currentDrawingAnswers.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      <AnimatePresence>
                        {currentDrawingAnswers.map((answer, index) => (
                          <motion.div
                            key={answer.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.05 }}
                          >
                            <AnswerCard
                              answer={answer}
                              selected={selectedAnswer === answer.id}
                              onClick={() => handleSelectAnswer(answer.id)}
                              disabled={hasGuessedForCurrent || timer === 0}
                            />
                          </motion.div>
                        ))}
                      </AnimatePresence>
                    </div>
                  ) : (
                    <Card className="p-8 bg-white/90 backdrop-blur-sm">
                      <div className="text-center text-muted-foreground">
                        <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
                        <p>Loading answers...</p>
                      </div>
                    </Card>
                  )}

                  {/* Timer Warning */}
                  {isTimerWarning && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-center text-destructive font-display font-semibold animate-pulse"
                    >
                      Time is running out! Make your guess now!
                    </motion.div>
                  )}
                </>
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
                        Guess Locked In!
                      </h3>
                      <p className="text-gray-600">
                        {currentDrawingIndex < allDrawingIds.length - 1
                          ? 'Moving to next drawing...'
                          : 'All guesses complete!'}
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
        {totalDrawingsToGuess > 1 && (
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
          <p>Be careful! Some answers are fake ones submitted by other players!</p>
        </motion.div>
      </div>
    </GameLayout>
  )
}
