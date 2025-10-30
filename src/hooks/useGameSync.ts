/**
 * useGameSync Hook
 *
 * Sets up Firebase real-time synchronization for:
 * - Game session data
 * - Player list updates
 *
 * This hook should be used in App.tsx or the main game container
 * to ensure all game state stays in sync with Firebase.
 */

import { useEffect } from 'react'
import { useGameStore } from '@/stores/gameStore'
import { usePlayerStore } from '@/stores/playerStore'
import { subscribeToGame, subscribeToPlayers } from '@/services/firestore'

/**
 * Hook to sync game and player data from Firebase
 *
 * @param roomCode - The current room code (null if not in a game)
 */
export function useGameSync(roomCode: string | null) {
  const updateFromFirebase = useGameStore((state) => state.updateFromFirebase)
  const updatePlayersFromFirebase = usePlayerStore((state) => state.updatePlayersFromFirebase)

  /**
   * Subscribe to game session updates
   */
  useEffect(() => {
    if (!roomCode) return

    console.log('[useGameSync] Subscribing to game:', roomCode)

    const unsubscribe = subscribeToGame(roomCode, (gameData) => {
      if (gameData) {
        console.log('[useGameSync] Game data updated:', gameData)
        updateFromFirebase(gameData)
      } else {
        console.warn('[useGameSync] Game not found or deleted:', roomCode)
        // Game no longer exists - clear session and redirect to landing
        const { clearSession } = require('@/services/reconnection')
        clearSession()
        // Reset stores
        useGameStore.setState({ roomCode: null })
        // Reload to landing page
        window.location.href = '/'
      }
    })

    return () => {
      console.log('[useGameSync] Unsubscribing from game:', roomCode)
      unsubscribe()
    }
  }, [roomCode, updateFromFirebase])

  /**
   * Subscribe to player list updates
   */
  useEffect(() => {
    if (!roomCode) return

    console.log('[useGameSync] Subscribing to players:', roomCode)

    const unsubscribe = subscribeToPlayers(roomCode, (players) => {
      console.log('[useGameSync] Players updated:', players.length, 'players')
      updatePlayersFromFirebase(players)
    })

    return () => {
      console.log('[useGameSync] Unsubscribing from players:', roomCode)
      unsubscribe()
    }
  }, [roomCode, updatePlayersFromFirebase])
}
