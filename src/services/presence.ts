/**
 * Firebase Realtime Database Presence Service
 *
 * Handles player connection tracking using Firebase Realtime Database's
 * built-in presence system with .info/connected and onDisconnect().
 *
 * Database structure:
 * /presence/{roomCode}/{playerId}: {
 *   state: 'online' | 'offline',
 *   lastChanged: timestamp,
 *   playerId: string,
 *   playerName: string
 * }
 */

import {
  ref,
  set,
  onValue,
  onDisconnect,
  serverTimestamp,
  off,
  get,
} from 'firebase/database'
import { realtimeDb } from '../lib/firebase'
import type { Player } from '../types'

/**
 * Player presence status
 */
export interface PresenceStatus {
  state: 'online' | 'offline'
  lastChanged: number
  playerId: string
  playerName: string
}

/**
 * Set up presence tracking for a player in a room
 *
 * @param roomCode - The 6-character room code
 * @param player - The player object
 * @returns Cleanup function to remove presence tracking
 */
export function setupPresence(
  roomCode: string,
  player: Player
): () => void {
  const userStatusRef = ref(
    realtimeDb,
    `presence/${roomCode}/${player.id}`
  )

  // Status when player is offline
  const isOfflineForDatabase: PresenceStatus = {
    state: 'offline',
    lastChanged: Date.now(),
    playerId: player.id,
    playerName: player.name,
  }

  // Status when player is online
  const isOnlineForDatabase: PresenceStatus = {
    state: 'online',
    lastChanged: Date.now(),
    playerId: player.id,
    playerName: player.name,
  }

  // Create a reference to the special '.info/connected' path
  // This path returns `true` when connected and `false` when disconnected
  const connectedRef = ref(realtimeDb, '.info/connected')

  onValue(
    connectedRef,
    (snapshot) => {
      // If we're not currently connected, don't do anything
      if (snapshot.val() === false) {
        return
      }

      // When we connect, set up onDisconnect() handler
      // This will automatically mark us as offline when we disconnect
      onDisconnect(userStatusRef)
        .set({
          ...isOfflineForDatabase,
          lastChanged: serverTimestamp(),
        })
        .then(() => {
          // The promise resolves as soon as the server acknowledges the onDisconnect() request
          // Now we can safely set ourselves as 'online'
          set(userStatusRef, {
            ...isOnlineForDatabase,
            lastChanged: serverTimestamp(),
          }).catch((error) => {
            // Silently handle permission errors - presence is non-critical
            if (error?.code === 'PERMISSION_DENIED') {
              console.warn(
                'Presence tracking unavailable: insufficient permissions'
              )
            } else {
              console.error('Error setting online status:', error)
            }
          })
        })
        .catch((error) => {
          // Silently handle permission errors - presence is non-critical
          if (error?.code === 'PERMISSION_DENIED') {
            console.warn(
              'Presence tracking unavailable: insufficient permissions'
            )
          } else {
            console.error('Error setting up presence:', error)
          }
        })
    },
    (error) => {
      // Handle connection subscription errors gracefully
      const firebaseError = error as { code?: string }
      if (firebaseError?.code === 'PERMISSION_DENIED') {
        console.warn('Presence tracking unavailable: insufficient permissions')
      } else {
        console.error('Error subscribing to connection status:', error)
      }
    }
  )

  // Return cleanup function
  return () => {
    // Unsubscribe from connection listener
    off(connectedRef)

    // Explicitly set offline status when cleaning up
    set(userStatusRef, {
      ...isOfflineForDatabase,
      lastChanged: Date.now(),
    }).catch((error) => {
      // Silently handle permission errors during cleanup
      if (error?.code !== 'PERMISSION_DENIED') {
        console.error('Error setting offline status:', error)
      }
    })
  }
}

/**
 * Subscribe to presence updates for all players in a room
 *
 * @param roomCode - The 6-character room code
 * @param callback - Called when presence status changes
 * @returns Unsubscribe function
 */
export function subscribeToPresence(
  roomCode: string,
  callback: (presenceMap: Record<string, PresenceStatus>) => void
): () => void {
  const presenceRef = ref(realtimeDb, `presence/${roomCode}`)

  onValue(
    presenceRef,
    (snapshot) => {
      const data = snapshot.val()

      if (data) {
        callback(data as Record<string, PresenceStatus>)
      } else {
        callback({})
      }
    },
    (error) => {
      // Handle permission errors gracefully
      const firebaseError = error as { code?: string }
      if (firebaseError?.code === 'PERMISSION_DENIED') {
        console.warn('Presence tracking unavailable: insufficient permissions')
      } else {
        console.error('Error subscribing to presence:', error)
      }
      callback({})
    }
  )

  // Return unsubscribe function
  return () => {
    off(presenceRef)
  }
}

/**
 * Check if a specific player is online
 *
 * @param roomCode - The 6-character room code
 * @param playerId - The player ID to check
 * @returns Promise that resolves to true if online, false otherwise
 */
export async function isPlayerOnline(
  roomCode: string,
  playerId: string
): Promise<boolean> {
  const userStatusRef = ref(
    realtimeDb,
    `presence/${roomCode}/${playerId}`
  )

  try {
    const snapshot = await get(userStatusRef)
    const status = snapshot.val() as PresenceStatus | null

    return status?.state === 'online'
  } catch (error: any) {
    // Silently handle permission errors
    if (error?.code !== 'PERMISSION_DENIED') {
      console.error('Error checking player online status:', error)
    }
    return false
  }
}

/**
 * Get all online players in a room
 *
 * @param roomCode - The 6-character room code
 * @returns Promise that resolves to array of online player IDs
 */
export async function getOnlinePlayers(
  roomCode: string
): Promise<string[]> {
  const presenceRef = ref(realtimeDb, `presence/${roomCode}`)

  try {
    const snapshot = await get(presenceRef)
    const data = snapshot.val() as Record<string, PresenceStatus> | null

    if (!data) return []

    return Object.keys(data).filter((playerId) => data[playerId].state === 'online')
  } catch (error: any) {
    // Silently handle permission errors
    if (error?.code !== 'PERMISSION_DENIED') {
      console.error('Error getting online players:', error)
    }
    return []
  }
}

/**
 * Manually set player as offline (for leaving game)
 *
 * @param roomCode - The 6-character room code
 * @param playerId - The player ID
 */
export async function setPlayerOffline(
  roomCode: string,
  playerId: string
): Promise<void> {
  const userStatusRef = ref(
    realtimeDb,
    `presence/${roomCode}/${playerId}`
  )

  try {
    await set(userStatusRef, {
      state: 'offline',
      lastChanged: serverTimestamp(),
      playerId,
      playerName: '', // Name not needed for offline
    })
  } catch (error: any) {
    // Silently handle permission errors
    if (error?.code !== 'PERMISSION_DENIED') {
      console.error('Error setting player offline:', error)
    }
  }
}

/**
 * Remove all presence data for a room (cleanup when game ends)
 *
 * @param roomCode - The 6-character room code
 */
export async function clearRoomPresence(roomCode: string): Promise<void> {
  const presenceRef = ref(realtimeDb, `presence/${roomCode}`)

  try {
    await set(presenceRef, null)
  } catch (error: any) {
    // Silently handle permission errors
    if (error?.code !== 'PERMISSION_DENIED') {
      console.error('Error clearing room presence:', error)
    }
  }
}
