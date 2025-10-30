/**
 * Realtime Database Service - Live Drawing Sync
 *
 * This service handles real-time drawing stroke synchronization using
 * Firebase Realtime Database for low-latency updates.
 *
 * Database structure (OLD - single drawer):
 * /drawings/{roomCode}/{roundNumber}/strokes: Array of stroke objects
 *
 * Database structure (NEW - multi-player simultaneous):
 * /drawings/{roomCode}/{roundNumber}/{playerId}/strokes: Array of stroke objects per player
 *
 * NOTE: This service supports both old and new structures during transition
 */

import {
  ref,
  push,
  set,
  onValue,
  off,
  remove,
  get,
} from 'firebase/database'
import { realtimeDb } from '../lib/firebase'
import type { Stroke } from '../types'

/**
 * Saves a drawing stroke to Realtime Database
 *
 * @param roomCode - The 6-character room code
 * @param roundNumber - Current round number
 * @param stroke - Stroke data to save
 * @returns Promise that resolves when stroke is saved
 */
export async function saveStroke(
  roomCode: string,
  roundNumber: number,
  stroke: Stroke
): Promise<void> {
  const strokesRef = ref(
    realtimeDb,
    `drawings/${roomCode}/${roundNumber}/strokes`
  )

  // Push stroke to array
  await push(strokesRef, stroke)
}

/**
 * Clears all drawing strokes for a round
 *
 * @param roomCode - The 6-character room code
 * @param roundNumber - Current round number
 */
export async function clearDrawing(
  roomCode: string,
  roundNumber: number
): Promise<void> {
  const drawingRef = ref(realtimeDb, `drawings/${roomCode}/${roundNumber}`)

  await remove(drawingRef)
}

/**
 * Clears all drawing data for a room (all rounds)
 *
 * @param roomCode - The 6-character room code
 */
export async function clearRoomDrawings(roomCode: string): Promise<void> {
  const roomRef = ref(realtimeDb, `drawings/${roomCode}`)

  await remove(roomRef)
}

/**
 * Subscribes to real-time drawing stroke updates
 *
 * @param roomCode - The 6-character room code
 * @param roundNumber - Current round number
 * @param callback - Callback function called when strokes update
 * @returns Unsubscribe function
 */
export function subscribeToDrawing(
  roomCode: string,
  roundNumber: number,
  callback: (strokes: Stroke[]) => void
): () => void {
  const strokesRef = ref(
    realtimeDb,
    `drawings/${roomCode}/${roundNumber}/strokes`
  )

  onValue(
    strokesRef,
    (snapshot) => {
      const data = snapshot.val()

      if (data) {
        // Convert object to array of strokes
        const strokes = Object.values(data) as Stroke[]
        callback(strokes)
      } else {
        callback([])
      }
    },
    (error) => {
      console.error('Error subscribing to drawing:', error)
      callback([])
    }
  )

  // Return unsubscribe function
  return () => {
    off(strokesRef)
  }
}

/**
 * Gets the current drawing strokes (one-time read)
 *
 * @param roomCode - The 6-character room code
 * @param roundNumber - Current round number
 * @returns Promise that resolves to array of strokes
 */
export async function getDrawing(
  roomCode: string,
  roundNumber: number
): Promise<Stroke[]> {
  return new Promise((resolve, reject) => {
    const strokesRef = ref(
      realtimeDb,
      `drawings/${roomCode}/${roundNumber}/strokes`
    )

    onValue(
      strokesRef,
      (snapshot) => {
        const data = snapshot.val()

        if (data) {
          const strokes = Object.values(data) as Stroke[]
          resolve(strokes)
        } else {
          resolve([])
        }

        // Unsubscribe after first read
        off(strokesRef)
      },
      (error) => {
        console.error('Error getting drawing:', error)
        reject(error)
      },
      { onlyOnce: true }
    )
  })
}

/**
 * Sets the entire drawing (replaces all strokes)
 * Use this when loading a saved drawing or replaying
 *
 * @param roomCode - The 6-character room code
 * @param roundNumber - Current round number
 * @param strokes - Array of strokes to set
 */
export async function setDrawing(
  roomCode: string,
  roundNumber: number,
  strokes: Stroke[]
): Promise<void> {
  const strokesRef = ref(
    realtimeDb,
    `drawings/${roomCode}/${roundNumber}/strokes`
  )

  // Convert array to object for Firebase (required for push-like behavior)
  const strokesObject = strokes.reduce((acc, stroke, index) => {
    acc[index] = stroke
    return acc
  }, {} as Record<number, Stroke>)

  await set(strokesRef, strokesObject)
}

// ============================================================================
// NEW: Multi-Player Simultaneous Drawing Functions
// These functions support per-player drawing sync
// ============================================================================

/**
 * Saves a drawing stroke for a specific player to Realtime Database
 * Used in simultaneous drawing mode where each player has their own drawing
 *
 * @param roomCode - The 6-character room code
 * @param roundNumber - Current round number
 * @param playerId - Player ID whose stroke this is
 * @param stroke - Stroke data to save
 * @returns Promise that resolves when stroke is saved
 */
export async function savePlayerStroke(
  roomCode: string,
  roundNumber: number,
  playerId: string,
  stroke: Stroke
): Promise<void> {
  const strokesRef = ref(
    realtimeDb,
    `drawings/${roomCode}/${roundNumber}/${playerId}/strokes`
  )

  // Push stroke to this player's array
  await push(strokesRef, stroke)
}

/**
 * Clears a specific player's drawing strokes for a round
 *
 * @param roomCode - The 6-character room code
 * @param roundNumber - Current round number
 * @param playerId - Player ID whose drawing to clear
 */
export async function clearPlayerDrawing(
  roomCode: string,
  roundNumber: number,
  playerId: string
): Promise<void> {
  const playerDrawingRef = ref(
    realtimeDb,
    `drawings/${roomCode}/${roundNumber}/${playerId}`
  )

  await remove(playerDrawingRef)
}

/**
 * Clears all players' drawings for a round
 *
 * @param roomCode - The 6-character room code
 * @param roundNumber - Current round number
 */
export async function clearRoundDrawings(
  roomCode: string,
  roundNumber: number
): Promise<void> {
  const roundRef = ref(realtimeDb, `drawings/${roomCode}/${roundNumber}`)

  await remove(roundRef)
}

/**
 * Subscribes to real-time drawing stroke updates for a specific player
 * Used to watch another player's drawing in real-time
 *
 * @param roomCode - The 6-character room code
 * @param roundNumber - Current round number
 * @param playerId - Player ID whose drawing to subscribe to
 * @param callback - Callback function called when strokes update
 * @returns Unsubscribe function
 */
export function subscribeToPlayerDrawing(
  roomCode: string,
  roundNumber: number,
  playerId: string,
  callback: (strokes: Stroke[]) => void
): () => void {
  const strokesRef = ref(
    realtimeDb,
    `drawings/${roomCode}/${roundNumber}/${playerId}/strokes`
  )

  onValue(
    strokesRef,
    (snapshot) => {
      const data = snapshot.val()

      if (data) {
        // Convert object to array of strokes
        const strokes = Object.values(data) as Stroke[]
        callback(strokes)
      } else {
        callback([])
      }
    },
    (error) => {
      console.error('Error subscribing to player drawing:', error)
      callback([])
    }
  )

  // Return unsubscribe function
  return () => {
    off(strokesRef)
  }
}

/**
 * Gets a specific player's drawing strokes (one-time read)
 *
 * @param roomCode - The 6-character room code
 * @param roundNumber - Current round number
 * @param playerId - Player ID whose drawing to get
 * @returns Promise that resolves to array of strokes
 */
export async function getPlayerDrawing(
  roomCode: string,
  roundNumber: number,
  playerId: string
): Promise<Stroke[]> {
  try {
    const strokesRef = ref(
      realtimeDb,
      `drawings/${roomCode}/${roundNumber}/${playerId}/strokes`
    )

    const snapshot = await get(strokesRef)
    const data = snapshot.val()

    if (data) {
      return Object.values(data) as Stroke[]
    } else {
      return []
    }
  } catch (error) {
    console.error('Error getting player drawing:', error)
    return []
  }
}

/**
 * Sets a player's entire drawing (replaces all strokes)
 * Use this when loading a saved drawing or replaying
 *
 * @param roomCode - The 6-character room code
 * @param roundNumber - Current round number
 * @param playerId - Player ID whose drawing to set
 * @param strokes - Array of strokes to set
 */
export async function setPlayerDrawing(
  roomCode: string,
  roundNumber: number,
  playerId: string,
  strokes: Stroke[]
): Promise<void> {
  const strokesRef = ref(
    realtimeDb,
    `drawings/${roomCode}/${roundNumber}/${playerId}/strokes`
  )

  // Convert array to object for Firebase (required for push-like behavior)
  const strokesObject = strokes.reduce((acc, stroke, index) => {
    acc[index] = stroke
    return acc
  }, {} as Record<number, Stroke>)

  await set(strokesRef, strokesObject)
}

/**
 * Gets all players' drawings for a round
 * Returns a map of playerId -> strokes array
 *
 * @param roomCode - The 6-character room code
 * @param roundNumber - Current round number
 * @returns Promise that resolves to map of playerId -> strokes
 */
export async function getAllPlayersDrawings(
  roomCode: string,
  roundNumber: number
): Promise<Record<string, Stroke[]>> {
  try {
    const roundRef = ref(realtimeDb, `drawings/${roomCode}/${roundNumber}`)

    const snapshot = await get(roundRef)
    const data = snapshot.val()

    if (!data) {
      return {}
    }

    // Convert Firebase object structure to map
    const drawings: Record<string, Stroke[]> = {}

    for (const [playerId, playerData] of Object.entries(data)) {
      if (playerData && typeof playerData === 'object' && 'strokes' in playerData) {
        const strokesData = (playerData as any).strokes
        if (strokesData) {
          drawings[playerId] = Object.values(strokesData) as Stroke[]
        } else {
          drawings[playerId] = []
        }
      }
    }

    return drawings
  } catch (error) {
    console.error('Error getting all players drawings:', error)
    return {}
  }
}

/**
 * Subscribes to all players' drawings for a round
 * Useful for spectator mode or monitoring drawing progress
 *
 * @param roomCode - The 6-character room code
 * @param roundNumber - Current round number
 * @param callback - Callback function called when any player's drawing updates
 * @returns Unsubscribe function
 */
export function subscribeToAllPlayersDrawings(
  roomCode: string,
  roundNumber: number,
  callback: (drawings: Record<string, Stroke[]>) => void
): () => void {
  const roundRef = ref(realtimeDb, `drawings/${roomCode}/${roundNumber}`)

  onValue(
    roundRef,
    (snapshot) => {
      const data = snapshot.val()

      if (!data) {
        callback({})
        return
      }

      const drawings: Record<string, Stroke[]> = {}

      for (const [playerId, playerData] of Object.entries(data)) {
        if (playerData && typeof playerData === 'object' && 'strokes' in playerData) {
          const strokesData = (playerData as any).strokes
          if (strokesData) {
            drawings[playerId] = Object.values(strokesData) as Stroke[]
          } else {
            drawings[playerId] = []
          }
        }
      }

      callback(drawings)
    },
    (error) => {
      console.error('Error subscribing to all players drawings:', error)
      callback({})
    }
  )

  // Return unsubscribe function
  return () => {
    off(roundRef)
  }
}
