/**
 * Main App Component
 *
 * Handles routing between game phases:
 * - Landing Page (no game/null phase)
 * - Avatar Creation (after joining/creating game)
 * - Lobby (waiting room)
 * - Drawing Phase
 * - Submitting Phase
 * - Guessing Phase
 * - Recap Phase
 * - Final Results
 * - Spectator View (for spectators)
 *
 * Also manages:
 * - Loading states and avatar creation flow
 * - Reconnection handling on app load
 * - Firebase presence tracking
 */

import { useState, useEffect } from 'react'
import { useGameStore } from './stores/gameStore'
import { usePlayerStore } from './stores/playerStore'
import { checkForExistingSession, clearSession, saveSessionToLocal } from './services/reconnection'
import { setupPresence } from './services/presence'
import { useConnectionNotifications } from './hooks/useConnectionNotifications'
import { useGameSync } from './hooks/useGameSync'
import { ensureAuthenticated } from './services/auth'

// Import all game screens
import { LandingPage } from './features/landing/LandingPage'
import { AvatarCreation } from './features/avatar/AvatarCreation'
import { Lobby } from './features/lobby/Lobby'
import { DrawingPhase } from './features/gameplay/DrawingPhase'
import { SubmittingPhase } from './features/gameplay/SubmittingPhase'
import { GuessingPhase } from './features/gameplay/GuessingPhase'
import { RecapPhase } from './features/gameplay/RecapPhase'
import { FinalResults } from './features/gameplay/FinalResults'
import { SpectatorView } from './features/spectator/SpectatorView'

/**
 * App Flow States
 */
type AppFlow =
  | 'landing'          // Landing page - no game joined
  | 'reconnecting'     // Attempting to reconnect to previous session
  | 'avatar-creation'  // Creating avatar after joining/creating
  | 'game'             // In game - use phase from gameStore
  | 'spectator'        // Spectator mode

function App() {
  const [appFlow, setAppFlow] = useState<AppFlow>('reconnecting')
  const [isLoading, setIsLoading] = useState(true)

  const phase = useGameStore((state) => state.phase)
  const roomCode = useGameStore((state) => state.roomCode)
  const localPlayer = usePlayerStore((state) => state.localPlayer)

  /**
   * Determine if player has completed avatar creation
   */
  const hasAvatar = localPlayer?.avatar && localPlayer?.name

  /**
   * Determine if player is spectator
   */
  const isSpectator = localPlayer?.isSpectator || false

  /**
   * Set up connection notifications
   */
  useConnectionNotifications(roomCode)

  /**
   * Set up Firebase real-time synchronization
   */
  useGameSync(roomCode)

  /**
   * Attempt reconnection on app load
   */
  useEffect(() => {
    const attemptReconnection = async () => {
      setIsLoading(true)

      try {
        // First, ensure user is authenticated with Firebase
        await ensureAuthenticated()
        console.log('User authenticated')

        const result = await checkForExistingSession()

        if (result && result.success && result.roomCode && result.playerId) {
          // Successfully reconnected - restore state from Firebase
          console.log('Reconnected to session:', result.roomCode)

          // Import Firestore services to restore player state
          const { getGame, getPlayer } = await import('./services/firestore')

          try {
            // Restore game state (this will be synced by useGameSync)
            const gameData = await getGame(result.roomCode)
            const playerData = await getPlayer(result.roomCode, result.playerId)

            if (gameData && playerData) {
              // Set room code to trigger Firebase subscriptions
              useGameStore.setState({ roomCode: result.roomCode })
              usePlayerStore.setState({ localPlayer: playerData })

              // Determine flow based on player state
              if (playerData.isSpectator) {
                setAppFlow('spectator')
              } else if (playerData.avatar && playerData.name) {
                setAppFlow('game')
              } else {
                setAppFlow('avatar-creation')
              }
            } else {
              // Data missing in Firebase, clear session
              console.warn('Could not restore game/player data from Firebase')
              clearSession()
              setAppFlow('landing')
            }
          } catch (restoreError) {
            console.error('Error restoring state from Firebase:', restoreError)
            clearSession()
            setAppFlow('landing')
          }
        } else {
          // No session to restore or reconnection failed
          if (result?.reason) {
            console.log('Reconnection failed:', result.reason)
          }
          clearSession()
          setAppFlow('landing')
        }
      } catch (error) {
        console.error('Error during reconnection:', error)
        clearSession()
        setAppFlow('landing')
      } finally {
        setIsLoading(false)
      }
    }

    attemptReconnection()
  }, []) // Only run once on mount

  /**
   * Set up presence tracking when player joins a game
   */
  useEffect(() => {
    if (!roomCode || !localPlayer) return

    // Save session to localStorage
    saveSessionToLocal(roomCode, localPlayer.id)

    // Set up Firebase presence tracking
    const cleanupPresence = setupPresence(roomCode, localPlayer)

    // Cleanup on unmount or when leaving game
    return () => {
      cleanupPresence()
    }
  }, [roomCode, localPlayer])

  /**
   * Handle game ready (after creating or joining)
   * Navigate to avatar creation or spectator view
   */
  const handleGameReady = () => {
    if (isSpectator) {
      setAppFlow('spectator')
    } else {
      setAppFlow('avatar-creation')
    }
  }

  /**
   * Handle avatar creation complete
   * Navigate to game or spectator view
   */
  const handleAvatarComplete = () => {
    if (isSpectator) {
      setAppFlow('spectator')
    } else {
      setAppFlow('game')
    }
  }

  /**
   * Handle leave game
   * Return to landing page and reset
   */
  const handleLeaveGame = () => {
    clearSession()
    setAppFlow('landing')

    // TODO: Clean up Firebase presence
    // TODO: Remove player from Firebase
  }

  /**
   * Handle play again
   * Return to lobby with same settings
   */
  const handlePlayAgain = () => {
    // TODO: Reset game state but keep players
    // For now, just go back to landing
    clearSession()
    setAppFlow('landing')
  }

  /**
   * Sync app flow with game state
   * Handle cases like page refresh or state changes
   */
  useEffect(() => {
    // Skip if still reconnecting or loading
    if (appFlow === 'reconnecting' || isLoading) return

    // If player is spectator, route to spectator view
    if (isSpectator && appFlow !== 'spectator' && roomCode) {
      setAppFlow('spectator')
      return
    }

    // If we have a room code and avatar, but we're not in game flow
    if (roomCode && hasAvatar && !isSpectator && appFlow !== 'game') {
      setAppFlow('game')
    }

    // If we have a room code but no avatar
    if (roomCode && !hasAvatar && !isSpectator && appFlow === 'landing') {
      setAppFlow('avatar-creation')
    }
  }, [roomCode, hasAvatar, isSpectator, appFlow, isLoading])

  /**
   * Render appropriate screen based on app flow and phase
   */
  const renderScreen = () => {
    // Reconnecting state
    if (appFlow === 'reconnecting') {
      return (
        <div className="min-h-screen bg-gradient-to-br from-purple-100 via-pink-50 to-yellow-100 flex items-center justify-center">
          <div className="text-center space-y-4">
            <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-primary mx-auto" />
            <p className="text-xl font-display font-semibold text-gray-700">
              Reconnecting...
            </p>
          </div>
        </div>
      )
    }

    // Landing Page
    if (appFlow === 'landing') {
      return <LandingPage onGameReady={handleGameReady} />
    }

    // Avatar Creation
    if (appFlow === 'avatar-creation') {
      return <AvatarCreation onComplete={handleAvatarComplete} />
    }

    // Spectator View
    if (appFlow === 'spectator') {
      return <SpectatorView />
    }

    // Game Flow - Route by phase
    if (appFlow === 'game') {
      switch (phase) {
        case 'lobby':
          return <Lobby />

        case 'drawing':
          return <DrawingPhase />

        case 'submitting':
          return <SubmittingPhase />

        case 'guessing':
          return <GuessingPhase />

        case 'recap':
          return <RecapPhase />

        case 'final':
          return (
            <FinalResults
              onLeaveGame={handleLeaveGame}
              onPlayAgain={handlePlayAgain}
            />
          )

        default:
          // Default to lobby if phase is unknown
          return <Lobby />
      }
    }

    // Fallback
    return <LandingPage onGameReady={handleGameReady} />
  }

  /**
   * Loading State
   */
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-100 via-pink-50 to-yellow-100 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-primary mx-auto" />
          <p className="text-xl font-display font-semibold text-gray-700">
            Loading...
          </p>
        </div>
      </div>
    )
  }

  return renderScreen()
}

export default App
