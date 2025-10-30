/**
 * Lobby/Waiting Room Component
 *
 * Features:
 * - Room code display with copy functionality
 * - Live player list with avatars and connection status
 * - Player count and spectator count
 * - Host settings panel (rounds, draw time, guess time)
 * - Start Game button (host only, requires min 3 players)
 * - Real-time updates via stores
 */

import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { GameLayout } from '@/components/layout/GameLayout'
import { RoomCodeDisplay } from '@/components/ui/room-code-display'
import { PlayerList } from '@/components/ui/player-list'
import { PhaseIndicator } from '@/components/ui/phase-indicator'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { useGameStore } from '@/stores/gameStore'
import { usePlayerStore } from '@/stores/playerStore'
import { Users, Settings, Play, AlertCircle } from 'lucide-react'
import type { GameSettings } from '@/types'
import { useSounds } from '@/hooks/useSounds'

export function Lobby() {
  const roomCode = useGameStore((state) => state.roomCode)
  const settings = useGameStore((state) => state.settings)
  const isHost = useGameStore((state) => state.isHost)
  const startGame = useGameStore((state) => state.startGame)

  const players = usePlayerStore((state) => state.players)
  const spectators = usePlayerStore((state) => state.spectators)

  const [localSettings, setLocalSettings] = useState<GameSettings>(settings)
  const [isStarting, setIsStarting] = useState(false)
  const { playSound } = useSounds()
  const previousPlayerCount = useRef(players.length)

  const connectedPlayers = players.filter((p) => p.connected && !p.isSpectator)
  const canStart = connectedPlayers.length >= 3

  /**
   * Play sound when new player joins
   */
  useEffect(() => {
    if (players.length > previousPlayerCount.current) {
      playSound('player-join')
    }
    previousPlayerCount.current = players.length
  }, [players.length, playSound])

  /**
   * Handle Start Game button click
   */
  const handleStartGame = async () => {
    if (!canStart) return

    setIsStarting(true)

    try {
      // TODO: Update game settings in Firebase before starting
      // await firebaseService.updateGameSettings(roomCode!, localSettings)

      // Get player IDs (excluding spectators)
      const playerIds = players.filter(p => !p.isSpectator).map(p => p.id)
      await startGame(playerIds)
    } catch (err) {
      console.error('Failed to start game:', err)
      setIsStarting(false)
    }
  }

  /**
   * Handle settings change
   */
  const handleSettingChange = (key: keyof GameSettings, value: number) => {
    setLocalSettings((prev) => ({
      ...prev,
      [key]: value,
    }))

    // TODO: Sync to Firebase for other players to see
    // await firebaseService.updateGameSettings(roomCode!, { ...localSettings, [key]: value })
  }

  return (
    <GameLayout
      maxWidth="2xl"
      header={
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <RoomCodeDisplay roomCode={roomCode || 'ERROR'} />
          <PhaseIndicator phase="lobby" />
        </div>
      }
    >
      <div className="space-y-8">
        {/* Title */}
        <motion.div
          className="text-center space-y-2"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-4xl md:text-5xl font-bold font-display text-transparent bg-clip-text bg-gradient-to-r from-purple-600 via-pink-500 to-yellow-500">
            Waiting Room
          </h1>
          <p className="text-lg text-gray-600">
            {isHost ? 'Configure settings and start when ready!' : 'Waiting for host to start the game...'}
          </p>
        </motion.div>

        {/* Player Count */}
        <motion.div
          className="flex items-center justify-center gap-4"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
        >
          <div className="flex items-center gap-2 px-4 py-2 bg-white/90 backdrop-blur-sm rounded-full shadow-lg">
            <Users className="w-5 h-5 text-primary" />
            <span className="font-display font-semibold">
              {connectedPlayers.length}/30 Players
            </span>
          </div>

          {spectators.length > 0 && (
            <Badge variant="secondary" className="px-4 py-2">
              {spectators.length} Spectators
            </Badge>
          )}
        </motion.div>

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Player List - Takes 2 columns */}
          <motion.div
            className="lg:col-span-2 space-y-4"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="p-6 bg-white/90 backdrop-blur-sm shadow-xl">
              <div className="space-y-4">
                <h2 className="text-2xl font-display font-bold">Players</h2>

                {connectedPlayers.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <p>Waiting for players to join...</p>
                  </div>
                ) : (
                  <PlayerList players={connectedPlayers} showScores={false} />
                )}
              </div>
            </Card>

            {/* Spectators */}
            {spectators.length > 0 && (
              <Card className="p-6 bg-white/70 backdrop-blur-sm">
                <div className="space-y-4">
                  <h3 className="text-xl font-display font-bold text-muted-foreground">
                    Spectators
                  </h3>
                  <PlayerList players={spectators} showScores={false} />
                </div>
              </Card>
            )}
          </motion.div>

          {/* Settings Panel - Takes 1 column */}
          <motion.div
            className="space-y-6"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
          >
            {/* Settings Card */}
            <Card className="p-6 bg-white/90 backdrop-blur-sm shadow-xl">
              <div className="space-y-6">
                <div className="flex items-center gap-2">
                  <Settings className="w-5 h-5 text-primary" />
                  <h2 className="text-xl font-display font-bold">Game Settings</h2>
                </div>

                {/* Rounds Setting */}
                <div className="space-y-3">
                  <Label className="text-sm font-semibold">Number of Rounds</Label>
                  <div className="grid grid-cols-2 gap-2">
                    {[3, 5, 7, 10].map((rounds) => (
                      <Button
                        key={rounds}
                        variant={localSettings.rounds === rounds ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => handleSettingChange('rounds', rounds)}
                        disabled={!isHost}
                        className="h-10"
                      >
                        {rounds} Rounds
                      </Button>
                    ))}
                  </div>
                </div>

                {/* Draw Time Setting */}
                <div className="space-y-3">
                  <Label className="text-sm font-semibold">Drawing Time</Label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { value: 60, label: '60s' },
                      { value: 90, label: '90s' },
                      { value: 120, label: '2m' },
                      { value: 180, label: '3m' },
                    ].map(({ value, label }) => (
                      <Button
                        key={value}
                        variant={localSettings.drawTime === value ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => handleSettingChange('drawTime', value)}
                        disabled={!isHost}
                        className="h-10"
                      >
                        {label}
                      </Button>
                    ))}
                  </div>
                </div>

                {/* Guess Time Setting */}
                <div className="space-y-3">
                  <Label className="text-sm font-semibold">Guessing Time</Label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { value: 30, label: '30s' },
                      { value: 45, label: '45s' },
                      { value: 60, label: '60s' },
                      { value: 90, label: '90s' },
                    ].map(({ value, label }) => (
                      <Button
                        key={value}
                        variant={localSettings.guessTime === value ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => handleSettingChange('guessTime', value)}
                        disabled={!isHost}
                        className="h-10"
                      >
                        {label}
                      </Button>
                    ))}
                  </div>
                </div>

                {!isHost && (
                  <p className="text-xs text-muted-foreground text-center">
                    Only the host can change settings
                  </p>
                )}
              </div>
            </Card>

            {/* Start Game Button (Host Only) */}
            {isHost && (
              <Card className="p-6 bg-gradient-to-br from-primary/10 to-accent/10 border-2 border-primary/20">
                <div className="space-y-4">
                  {!canStart && (
                    <div className="flex items-start gap-2 text-sm text-muted-foreground">
                      <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                      <p>Need at least 3 players to start the game</p>
                    </div>
                  )}

                  <Button
                    size="lg"
                    className="w-full h-14 text-lg font-display"
                    onClick={handleStartGame}
                    disabled={!canStart || isStarting}
                  >
                    {isStarting ? (
                      'Starting...'
                    ) : (
                      <>
                        <Play className="w-5 h-5 mr-2" />
                        Start Game
                      </>
                    )}
                  </Button>

                  <p className="text-xs text-center text-muted-foreground">
                    All players will be able to draw and guess!
                  </p>
                </div>
              </Card>
            )}
          </motion.div>
        </div>

        {/* Game Rules */}
        <motion.div
          className="text-center space-y-2 text-sm text-gray-600"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          <p className="font-semibold">How to Play:</p>
          <p>
            Take turns drawing prompts. Others submit fake answers and guess the real one.
            <br />
            Earn points for correct guesses and fooling other players!
          </p>
        </motion.div>
      </div>
    </GameLayout>
  )
}
