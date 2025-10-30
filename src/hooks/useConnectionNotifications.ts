/**
 * Connection Notifications Hook
 *
 * Listens to player connection/disconnection events and shows toast notifications.
 * Also handles drawer disconnect scenarios.
 */

import { useEffect, useRef } from 'react'
import { useToast } from '@/components/ui/toast'
import { useGameStore } from '@/stores/gameStore'
import { usePlayerStore } from '@/stores/playerStore'
import { subscribeToPresence, type PresenceStatus } from '@/services/presence'
import { createReconnectionTimer, cancelReconnectionTimer, getReconnectionTimeout } from '@/services/reconnection'

/**
 * Hook to display connection event notifications
 *
 * @param roomCode - The current room code
 */
export function useConnectionNotifications(roomCode: string | null) {
  const toast = useToast()
  const previousPresenceRef = useRef<Record<string, PresenceStatus>>({})
  const reconnectionTimersRef = useRef<Record<string, NodeJS.Timeout>>({})

  const currentDrawerId = useGameStore((state) => state.currentDrawerId)
  const phase = useGameStore((state) => state.phase)
  const handleDrawerDisconnect = useGameStore((state) => state.handleDrawerDisconnect)

  const players = usePlayerStore((state) => state.players)
  const setPlayerConnection = usePlayerStore((state) => state.setPlayerConnection)

  /**
   * Subscribe to presence updates
   */
  useEffect(() => {
    if (!roomCode) return

    const unsubscribe = subscribeToPresence(roomCode, (presenceMap) => {
      const previousPresence = previousPresenceRef.current

      // Check each player's presence status
      Object.keys(presenceMap).forEach((playerId) => {
        const currentStatus = presenceMap[playerId]
        const previousStatus = previousPresence[playerId]

        // Skip if this is the first time we're seeing this player
        if (!previousStatus) {
          previousPresenceRef.current[playerId] = currentStatus
          return
        }

        const player = players.find((p) => p.id === playerId)
        if (!player) return

        // Player went offline
        if (previousStatus.state === 'online' && currentStatus.state === 'offline') {
          // Update player connection status
          setPlayerConnection(playerId, false)

          // Show toast notification
          toast.warning(`${player.name} disconnected`, getReconnectionTimeout())

          // Start reconnection timer
          const timer = createReconnectionTimer(playerId, (disconnectedPlayerId) => {
            // Player didn't reconnect in time
            const disconnectedPlayer = players.find((p) => p.id === disconnectedPlayerId)

            if (disconnectedPlayer) {
              toast.info(`${disconnectedPlayer.name} left the game`)
            }

            // If this was the drawer, handle drawer disconnect
            if (disconnectedPlayerId === currentDrawerId && ['drawing', 'submitting'].includes(phase)) {
              toast.warning(`Drawer disconnected. Moving to next round...`)
              handleDrawerDisconnect()
            }

            // Clean up timer
            delete reconnectionTimersRef.current[disconnectedPlayerId]
          })

          reconnectionTimersRef.current[playerId] = timer
        }

        // Player came back online (reconnected)
        if (previousStatus.state === 'offline' && currentStatus.state === 'online') {
          // Update player connection status
          setPlayerConnection(playerId, true)

          // Cancel reconnection timer if exists
          if (reconnectionTimersRef.current[playerId]) {
            cancelReconnectionTimer(reconnectionTimersRef.current[playerId])
            delete reconnectionTimersRef.current[playerId]
          }

          // Show toast notification
          toast.success(`${player.name} reconnected!`)
        }
      })

      // Update previous presence
      previousPresenceRef.current = presenceMap
    })

    // Cleanup
    return () => {
      unsubscribe()

      // Cancel all reconnection timers
      Object.values(reconnectionTimersRef.current).forEach((timer) => {
        cancelReconnectionTimer(timer)
      })
      reconnectionTimersRef.current = {}
    }
  }, [roomCode, players, currentDrawerId, phase, toast, setPlayerConnection, handleDrawerDisconnect])
}
