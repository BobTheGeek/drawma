/**
 * Recap Phase Component - Multi-Player Auto-Cycling Results
 *
 * Auto-cycles through each drawing showing:
 * - The drawing
 * - The correct answer
 * - Who guessed correctly
 * - Fake answers and who was fooled
 * - Points earned
 *
 * Features:
 * - Auto-cycles through all drawings (15s each)
 * - Shows results for each drawing individually
 * - Final leaderboard after all drawings
 * - Confetti for leading player
 * - Advance to next round or final results
 */

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Confetti from 'react-confetti'
import { useWindowSize } from 'usehooks-ts'
import { GameLayout } from '@/components/layout/GameLayout'
import { PhaseIndicator } from '@/components/ui/phase-indicator'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { DrawingViewer } from '@/features/draw/DrawingViewer'
import { useGameStore, useRoundPrompts } from '@/stores/gameStore'
import { usePlayerStore } from '@/stores/playerStore'
import { useDrawingStore, usePlayerDrawings } from '@/stores/drawingStore'
import { useSubmissionStore, useDrawingFakeAnswers, useDrawingGuesses } from '@/stores/submissionStore'
import { CheckCircle, Trophy, Zap, ArrowRight, Crown, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useSounds } from '@/hooks/useSounds'

const RECAP_DISPLAY_TIME = 15000 // 15 seconds per drawing

export function RecapPhase() {
  const { width, height } = useWindowSize()
  const { playSound } = useSounds()
  const hasPlayedCorrectSound = useRef(false)
  const [currentDrawingIndex, setCurrentDrawingIndex] = useState(0)
  const [showLeaderboard, setShowLeaderboard] = useState(false)

  const roomCode = useGameStore((state) => state.roomCode)
  const currentRound = useGameStore((state) => state.currentRound)
  const settings = useGameStore((state) => state.settings)
  const nextPhase = useGameStore((state) => state.nextPhase)
  const advanceRound = useGameStore((state) => state.advanceRound)
  const roundPrompts = useRoundPrompts()

  const players = usePlayerStore((state) => state.players)
  const getLeaderboard = usePlayerStore((state) => state.getLeaderboard)
  const updatePlayerScore = usePlayerStore((state) => state.updatePlayerScore)

  const playerDrawings = usePlayerDrawings()
  const loadAllRoundDrawings = useDrawingStore((state) => state.loadAllRoundDrawings)

  const loadGuessesForDrawing = useSubmissionStore((state) => state.loadGuessesForDrawing)

  const leaderboard = getLeaderboard()
  const leadingPlayer = leaderboard[0]

  // Get all drawing IDs
  const allDrawingIds = Object.keys(playerDrawings)
  const currentDrawingId = allDrawingIds[currentDrawingIndex]

  // Get data for current drawing
  const currentDrawingStrokes = currentDrawingId ? playerDrawings[currentDrawingId] || [] : []
  const currentDrawingPlayer = players.find((p) => p.id === currentDrawingId)
  const currentDrawingPrompt = currentDrawingId ? roundPrompts[currentDrawingId] : null
  const currentDrawingFakeAnswers = useDrawingFakeAnswers(currentDrawingId || '')
  const currentDrawingGuesses = useDrawingGuesses(currentDrawingId || '')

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
   * Load guesses for current drawing
   */
  useEffect(() => {
    if (currentDrawingId && roomCode) {
      loadGuessesForDrawing(roomCode, currentRound, currentDrawingId).catch((err) => {
        console.error('Failed to load guesses:', err)
      })
    }
  }, [currentDrawingId, roomCode, currentRound, loadGuessesForDrawing])

  /**
   * Auto-cycle through drawings
   */
  useEffect(() => {
    if (showLeaderboard) return

    const timer = setTimeout(() => {
      if (currentDrawingIndex < allDrawingIds.length - 1) {
        // Move to next drawing
        setCurrentDrawingIndex((prev) => prev + 1)
      } else {
        // All drawings shown, show final leaderboard
        setShowLeaderboard(true)
      }
    }, RECAP_DISPLAY_TIME)

    return () => clearTimeout(timer)
  }, [currentDrawingIndex, allDrawingIds.length, showLeaderboard])

  /**
   * Play correct answer sound on mount
   */
  useEffect(() => {
    if (!hasPlayedCorrectSound.current) {
      playSound('correct-answer')
      hasPlayedCorrectSound.current = true
    }
  }, [playSound])

  /**
   * Calculate scores for current drawing
   */
  useEffect(() => {
    if (!currentDrawingId) return

    // Calculate and award points for this drawing
    const correctGuesses = Object.entries(currentDrawingGuesses).filter(
      ([_, answerId]) => answerId === 'real_prompt'
    )

    // Award points to correct guessers
    correctGuesses.forEach(([guesserId]) => {
      updatePlayerScore(guesserId, 1000)
    })

    // Award points to drawer
    if (correctGuesses.length > 0) {
      updatePlayerScore(currentDrawingId, correctGuesses.length * 1000)
    }

    // Award points for fooling players with fake answers
    Object.entries(currentDrawingFakeAnswers).forEach(([submitterId, _]) => {
      const fooledCount = Object.values(currentDrawingGuesses).filter(
        (answerId) => answerId === submitterId
      ).length

      if (fooledCount > 0) {
        updatePlayerScore(submitterId, fooledCount * 500)
      }
    })
  }, [
    currentDrawingId,
    currentDrawingGuesses,
    currentDrawingFakeAnswers,
    updatePlayerScore,
  ])

  /**
   * Get players who guessed correctly for current drawing
   */
  const getCorrectGuessers = () => {
    return Object.entries(currentDrawingGuesses)
      .filter(([_, answerId]) => answerId === 'real_prompt')
      .map(([playerId]) => players.find((p) => p.id === playerId))
      .filter(Boolean)
  }

  /**
   * Get players fooled by a fake answer
   */
  const getFooledPlayers = (submitterId: string) => {
    return Object.entries(currentDrawingGuesses)
      .filter(([_, answerId]) => answerId === submitterId)
      .map(([playerId]) => players.find((p) => p.id === playerId))
      .filter(Boolean)
  }

  /**
   * Handle advance to next round or final results
   */
  const handleAdvance = async () => {
    if (currentRound >= settings.rounds) {
      // Game is over, go to final results
      await nextPhase()
    } else {
      // Advance to next round
      const activePlayers = players.filter((p) => !p.isSpectator).map((p) => p.id)
      await advanceRound(activePlayers)
    }
  }

  /**
   * Skip to leaderboard
   */
  const handleSkipToLeaderboard = () => {
    setShowLeaderboard(true)
  }

  // If showing leaderboard
  if (showLeaderboard) {
    return (
      <GameLayout
        maxWidth="2xl"
        header={
          <div className="flex items-center justify-center">
            <PhaseIndicator phase="recap" />
          </div>
        }
      >
        {/* Confetti for leading player */}
        {leadingPlayer && leadingPlayer.score > 0 && (
          <Confetti
            width={width}
            height={height}
            recycle={false}
            numberOfPieces={200}
            gravity={0.3}
          />
        )}

        <div className="space-y-6">
          {/* Title */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center space-y-2"
          >
            <h2 className="text-3xl md:text-4xl font-bold font-display text-primary">
              Round {currentRound} Complete!
            </h2>
            <p className="text-lg text-gray-600">Here's how everyone did</p>
          </motion.div>

          {/* Leaderboard */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="p-6 bg-gradient-to-br from-purple-50 to-pink-50 border-2 border-primary/20">
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Trophy className="w-6 h-6 text-yellow-500" />
                  <h3 className="text-2xl font-display font-bold">Leaderboard</h3>
                </div>

                <div className="space-y-2">
                  {leaderboard.slice(0, 10).map((player, index) => (
                    <motion.div
                      key={player.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.2 + index * 0.05 }}
                      className={cn(
                        'flex items-center gap-3 p-3 rounded-lg',
                        index === 0 &&
                          'bg-gradient-to-r from-yellow-100 to-orange-100 border-2 border-yellow-400',
                        index !== 0 && 'bg-white/50'
                      )}
                    >
                      {/* Rank */}
                      <div className="flex items-center justify-center w-8 h-8">
                        {index === 0 ? (
                          <Crown className="w-6 h-6 text-yellow-500 fill-yellow-400" />
                        ) : (
                          <span className="text-lg font-display font-bold text-muted-foreground">
                            {index + 1}
                          </span>
                        )}
                      </div>

                      {/* Avatar */}
                      <Avatar className="w-10 h-10 border-2 border-white">
                        <AvatarImage src={player.avatar} alt={player.name} />
                        <AvatarFallback style={{ backgroundColor: player.color }}>
                          {player.name.slice(0, 2)}
                        </AvatarFallback>
                      </Avatar>

                      {/* Name */}
                      <div className="flex-1">
                        <p
                          className={cn(
                            'font-display font-semibold',
                            index === 0 && 'text-lg'
                          )}
                        >
                          {player.name}
                        </p>
                      </div>

                      {/* Score */}
                      <Badge
                        variant={index === 0 ? 'default' : 'secondary'}
                        className={cn(
                          'text-lg font-display font-bold px-4 py-1',
                          index === 0 &&
                            'bg-gradient-to-r from-yellow-400 to-orange-400 text-white'
                        )}
                      >
                        {player.score}
                      </Badge>
                    </motion.div>
                  ))}
                </div>
              </div>
            </Card>
          </motion.div>

          {/* Next Round Button */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            <Button
              size="lg"
              className="w-full h-14 text-lg font-display"
              onClick={handleAdvance}
            >
              {currentRound >= settings.rounds ? (
                <>
                  View Final Results
                  <Trophy className="ml-2 w-5 h-5" />
                </>
              ) : (
                <>
                  Next Round
                  <ArrowRight className="ml-2 w-5 h-5" />
                </>
              )}
            </Button>
          </motion.div>
        </div>
      </GameLayout>
    )
  }

  // Show current drawing results
  return (
    <GameLayout
      maxWidth="2xl"
      header={
        <div className="flex items-center justify-between">
          <PhaseIndicator phase="recap" />
          <Badge variant="outline" className="text-sm font-display">
            Drawing {currentDrawingIndex + 1} of {allDrawingIds.length}
          </Badge>
        </div>
      }
    >
      <AnimatePresence mode="wait">
        {currentDrawingId && currentDrawingPlayer && currentDrawingPrompt ? (
          <motion.div
            key={currentDrawingId}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="space-y-6"
          >
            {/* Drawing and Correct Answer */}
            <Card className="p-6 bg-white/90 backdrop-blur-sm shadow-xl">
              <div className="grid md:grid-cols-2 gap-6">
                {/* Drawing */}
                <div className="space-y-3">
                  <h3 className="text-lg font-display font-semibold">
                    {currentDrawingPlayer.name}'s Drawing
                  </h3>
                  <div className="relative aspect-video w-full bg-white rounded-lg border-2 border-border overflow-hidden">
                    <DrawingViewer strokes={currentDrawingStrokes} />
                  </div>
                </div>

                {/* Correct Answer */}
                <div className="flex flex-col justify-center space-y-4">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-6 h-6 text-green-500" />
                    <h3 className="text-lg font-display font-semibold">Correct Answer</h3>
                  </div>

                  <Card className="p-6 bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-500">
                    <p className="text-2xl md:text-3xl font-display font-bold text-green-700 text-center">
                      {currentDrawingPrompt}
                    </p>
                  </Card>

                  {/* Correct Guessers */}
                  <div className="space-y-2">
                    <p className="text-sm text-muted-foreground font-medium">
                      Players who guessed correctly:
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {getCorrectGuessers().map((player: any) => (
                        <Badge
                          key={player.id}
                          variant="secondary"
                          className="bg-green-100 text-green-700 border-green-300"
                        >
                          {player.name} +1000
                        </Badge>
                      ))}
                      {getCorrectGuessers().length === 0 && (
                        <span className="text-sm text-muted-foreground">
                          No one guessed correctly
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </Card>

            {/* Fake Answers */}
            {Object.keys(currentDrawingFakeAnswers).length > 0 && (
              <div className="space-y-4">
                <h3 className="text-xl font-display font-semibold flex items-center gap-2">
                  <Zap className="w-5 h-5 text-yellow-500" />
                  Fake Answers
                </h3>

                <div className="grid gap-4">
                  {Object.entries(currentDrawingFakeAnswers).map(
                    ([submitterId, answerText]) => {
                      const author = players.find((p) => p.id === submitterId)
                      const fooledPlayers = getFooledPlayers(submitterId)
                      const points = fooledPlayers.length * 500

                      return (
                        <Card
                          key={submitterId}
                          className="p-4 bg-white/90 backdrop-blur-sm"
                        >
                          <div className="flex flex-col md:flex-row md:items-center gap-4">
                            {/* Answer Text */}
                            <div className="flex-1">
                              <p className="text-lg font-display font-semibold">"{answerText}"</p>
                              {author && (
                                <p className="text-sm text-muted-foreground mt-1">
                                  Submitted by: <span className="font-medium">{author.name}</span>
                                </p>
                              )}
                            </div>

                            {/* Fooled Players */}
                            <div className="space-y-2">
                              {fooledPlayers.length > 0 ? (
                                <>
                                  <Badge
                                    variant="secondary"
                                    className="bg-yellow-100 text-yellow-700 border-yellow-300"
                                  >
                                    +{points} points
                                  </Badge>
                                  <div className="flex flex-wrap gap-1">
                                    {fooledPlayers.map((player: any) => (
                                      <Avatar
                                        key={player.id}
                                        className="w-6 h-6 border border-white"
                                      >
                                        <AvatarImage src={player.avatar} alt={player.name} />
                                        <AvatarFallback
                                          style={{ backgroundColor: player.color }}
                                        >
                                          {player.name.slice(0, 1)}
                                        </AvatarFallback>
                                      </Avatar>
                                    ))}
                                  </div>
                                  <p className="text-xs text-muted-foreground">
                                    Fooled {fooledPlayers.length} player
                                    {fooledPlayers.length !== 1 ? 's' : ''}
                                  </p>
                                </>
                              ) : (
                                <Badge variant="outline" className="text-muted-foreground">
                                  No one fooled
                                </Badge>
                              )}
                            </div>
                          </div>
                        </Card>
                      )
                    }
                  )}
                </div>
              </div>
            )}

            {/* Skip Button */}
            <Button
              variant="outline"
              size="lg"
              className="w-full"
              onClick={handleSkipToLeaderboard}
            >
              Skip to Leaderboard
              <ChevronRight className="ml-2 w-5 h-5" />
            </Button>
          </motion.div>
        ) : (
          <Card className="p-8 bg-white/90 backdrop-blur-sm">
            <div className="text-center text-muted-foreground">
              <p>Loading results...</p>
            </div>
          </Card>
        )}
      </AnimatePresence>
    </GameLayout>
  )
}
