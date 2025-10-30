/**
 * Spectator View Component
 *
 * Read-only view of the game for spectators.
 * Shows all game phases without allowing interaction.
 *
 * Features:
 * - Spectator badge in header
 * - Read-only view of all phases
 * - Live drawing viewer
 * - Can send emoji reactions
 * - Cannot submit answers, guess, or affect gameplay
 */

import { GameLayout } from '@/components/layout/GameLayout'
import { Badge } from '@/components/ui/badge'
import { PhaseIndicator } from '@/components/ui/phase-indicator'
import { Timer } from '@/components/ui/timer'
import { PlayerList } from '@/components/ui/player-list'
import { Card } from '@/components/ui/card'
import { DrawingViewer } from '@/features/draw/DrawingViewer'
import { useGamePhase, useTimer, useCurrentRound, useGameSettings } from '@/stores/gameStore'
import { usePlayers, useSpectators } from '@/stores/playerStore'
import { useDrawingStore } from '@/stores/drawingStore'
import { useSubmissionStore } from '@/stores/submissionStore'
import { Eye, Users, Trophy, Pencil } from 'lucide-react'
import { motion } from 'framer-motion'

export function SpectatorView() {
  const phase = useGamePhase()
  const currentRound = useCurrentRound()
  const settings = useGameSettings()
  const timer = useTimer()

  const players = usePlayers()
  const spectators = useSpectators()

  const strokes = useDrawingStore((state) => state.strokes)
  const fakeAnswers = useSubmissionStore((state) => state.fakeAnswers)
  const currentDrawingAnswers = useSubmissionStore((state) => state.currentDrawingAnswers)

  /**
   * Render content based on current phase
   */
  const renderPhaseContent = () => {
    switch (phase) {
      case 'lobby':
        return <LobbySpectatorView players={players} spectators={spectators} />

      case 'drawing':
        return (
          <DrawingSpectatorView
            strokes={strokes}
          />
        )

      case 'submitting':
        return (
          <SubmittingSpectatorView
            strokes={strokes}
            submissionCount={Object.values(fakeAnswers).reduce((count, drawingFakes) => count + Object.keys(drawingFakes).length, 0)}
            totalPlayers={players.filter((p) => !p.isSpectator).length}
          />
        )

      case 'guessing':
        return (
          <GuessingSpectatorView
            strokes={strokes}
            answers={currentDrawingAnswers}
            guessCount={0} // Note: Multi-player guessing doesn't have simple count
            totalPlayers={players.filter((p) => !p.isSpectator).length}
          />
        )

      case 'recap':
        return <RecapSpectatorView />

      case 'final':
        return <FinalSpectatorView />

      default:
        return (
          <div className="text-center py-12">
            <p className="text-gray-500">Loading game...</p>
          </div>
        )
    }
  }

  return (
    <GameLayout
      maxWidth="2xl"
      header={
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {/* Spectator Badge */}
            <Badge variant="secondary" className="flex items-center gap-2 px-4 py-2">
              <Eye className="w-4 h-4" />
              <span className="font-display">Spectator</span>
            </Badge>

            {phase !== 'lobby' && phase !== 'final' && (
              <>
                <PhaseIndicator phase={phase} />
                <Badge variant="outline" className="text-sm font-display">
                  Round {currentRound}/{settings.rounds}
                </Badge>
              </>
            )}
          </div>

          {['drawing', 'submitting', 'guessing', 'recap'].includes(phase) && (
            <Timer
              seconds={timer.timer}
              totalSeconds={
                phase === 'drawing'
                  ? settings.drawTime
                  : phase === 'submitting'
                  ? 30
                  : phase === 'guessing'
                  ? settings.guessTime
                  : 15
              }
            />
          )}
        </div>
      }
    >
      <div className="space-y-8">
        {renderPhaseContent()}

        {/* Player List - Always visible */}
        <Card className="p-6">
          <h3 className="text-xl font-display font-bold mb-4 flex items-center gap-2">
            <Users className="w-5 h-5" />
            Players
          </h3>
          <PlayerList players={players} showScores />
        </Card>
      </div>
    </GameLayout>
  )
}

/**
 * Lobby spectator view
 */
function LobbySpectatorView({
  players,
  spectators,
}: {
  players: any[]
  spectators: any[]
}) {
  return (
    <motion.div
      className="text-center space-y-8"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="space-y-4">
        <h1 className="text-5xl md:text-6xl font-display font-bold text-gray-800">
          Waiting for game to start...
        </h1>
        <p className="text-xl text-gray-600">
          You are watching as a spectator
        </p>
      </div>

      <Card className="p-8 bg-white/90 backdrop-blur-sm">
        <div className="space-y-6">
          <div>
            <h3 className="text-2xl font-display font-bold mb-2">
              {players.length} Players
            </h3>
            <p className="text-gray-600">Waiting for host to start the game</p>
          </div>

          {spectators.length > 0 && (
            <div className="pt-6 border-t">
              <h3 className="text-xl font-display font-bold mb-2 flex items-center gap-2">
                <Eye className="w-5 h-5" />
                {spectators.length} Spectators
              </h3>
              <p className="text-sm text-gray-600">Including you</p>
            </div>
          )}
        </div>
      </Card>
    </motion.div>
  )
}

/**
 * Drawing phase spectator view
 * Note: In multi-player mode, all players draw simultaneously,
 * so spectators see a general drawing phase message
 */
function DrawingSpectatorView({
  strokes,
}: {
  strokes: any[]
}) {
  return (
    <div className="space-y-6">
      <Card className="p-6 bg-gradient-to-r from-purple-50 to-pink-50">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-display font-bold text-gray-800 mb-2">
              Drawing Phase
            </h2>
            <p className="text-gray-600 flex items-center gap-2">
              <Pencil className="w-4 h-4" />
              All players are drawing their prompts...
            </p>
          </div>
        </div>
      </Card>

      {/* Live Drawing Viewer */}
      <Card className="p-6">
        <h3 className="text-xl font-display font-bold mb-4">Live Drawing</h3>
        <DrawingViewer strokes={strokes} />
      </Card>

      {/* Hidden prompt note */}
      <Card className="p-4 bg-gray-50 border-dashed">
        <p className="text-sm text-gray-600 text-center">
          The drawing prompt is hidden. You will see the answers in the next phase!
        </p>
      </Card>
    </div>
  )
}

/**
 * Submitting phase spectator view
 * Note: In multi-player mode, players submit fake answers for all drawings
 */
function SubmittingSpectatorView({
  strokes,
  submissionCount,
  totalPlayers,
}: {
  strokes: any[]
  submissionCount: number
  totalPlayers: number
}) {
  return (
    <div className="space-y-6">
      <Card className="p-6 bg-gradient-to-r from-blue-50 to-indigo-50">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-display font-bold text-gray-800 mb-2">
              Submitting Answers
            </h2>
            <p className="text-gray-600">
              Players are submitting fake answers...
            </p>
          </div>
          <Badge variant="outline" className="text-lg px-4 py-2">
            {submissionCount}/{totalPlayers} submitted
          </Badge>
        </div>
      </Card>

      {/* Drawing Display */}
      <Card className="p-6">
        <h3 className="text-xl font-display font-bold mb-4">The Drawing</h3>
        <DrawingViewer strokes={strokes} />
      </Card>
    </div>
  )
}

/**
 * Guessing phase spectator view
 * Note: In multi-player mode, players guess all drawings
 */
function GuessingSpectatorView({
  strokes,
  answers,
  guessCount,
  totalPlayers,
}: {
  strokes: any[]
  answers: any[]
  guessCount: number
  totalPlayers: number
}) {
  return (
    <div className="space-y-6">
      <Card className="p-6 bg-gradient-to-r from-yellow-50 to-orange-50">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-display font-bold text-gray-800 mb-2">
              Guessing Phase
            </h2>
            <p className="text-gray-600">
              Players are guessing which answer is real...
            </p>
          </div>
          <Badge variant="outline" className="text-lg px-4 py-2">
            {guessCount}/{totalPlayers} guessed
          </Badge>
        </div>
      </Card>

      {/* Drawing Display */}
      <Card className="p-6">
        <h3 className="text-xl font-display font-bold mb-4">The Drawing</h3>
        <DrawingViewer strokes={strokes} />
      </Card>

      {/* Answers Display (read-only) */}
      <Card className="p-6">
        <h3 className="text-xl font-display font-bold mb-4">Answers</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {answers.map((answer) => (
            <div
              key={answer.id}
              className="p-4 border-2 rounded-lg bg-gray-50 cursor-not-allowed opacity-75"
            >
              <p className="text-lg text-gray-700">{answer.text}</p>
            </div>
          ))}
        </div>
        <p className="text-sm text-gray-500 text-center mt-4">
          Spectators cannot vote
        </p>
      </Card>
    </div>
  )
}

/**
 * Recap phase spectator view
 */
function RecapSpectatorView() {
  return (
    <Card className="p-8 text-center">
      <Trophy className="w-16 h-16 mx-auto mb-4 text-yellow-500" />
      <h2 className="text-3xl font-display font-bold text-gray-800 mb-2">
        Round Recap
      </h2>
      <p className="text-gray-600">
        Viewing scores and results...
      </p>
      {/* TODO: Import and use RecapPhase component content here */}
    </Card>
  )
}

/**
 * Final results spectator view
 */
function FinalSpectatorView() {
  return (
    <Card className="p-8 text-center">
      <Trophy className="w-20 h-20 mx-auto mb-4 text-yellow-500" />
      <h2 className="text-4xl font-display font-bold text-gray-800 mb-2">
        Game Complete!
      </h2>
      <p className="text-gray-600">
        Thanks for watching!
      </p>
      {/* TODO: Import and use FinalResults component content here */}
    </Card>
  )
}
