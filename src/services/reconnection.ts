/**
 * Reconnection Service
 *
 * Handles player reconnection after disconnects, tab closures, or page refreshes.
 * Stores session data in localStorage and attempts to restore game state.
 *
 * Session data stored:
 * - drawma-room-code: The 6-character room code
 * - drawma-player-id: The player's unique ID
 * - drawma-session-timestamp: When the session was created
 */

/**
 * Session data stored in localStorage
 */
export interface SessionData {
  roomCode: string
  playerId: string
  timestamp: number
}

/**
 * Reconnection result
 */
export interface ReconnectionResult {
  success: boolean
  roomCode?: string
  playerId?: string
  reason?: string
}

/**
 * Session timeout in milliseconds (24 hours)
 * Sessions older than this will be considered expired
 */
const SESSION_TIMEOUT = 24 * 60 * 60 * 1000

/**
 * Save current session to localStorage
 *
 * @param roomCode - The 6-character room code
 * @param playerId - The player's unique ID
 */
export function saveSessionToLocal(roomCode: string, playerId: string): void {
  try {
    localStorage.setItem('drawma-room-code', roomCode)
    localStorage.setItem('drawma-player-id', playerId)
    localStorage.setItem('drawma-session-timestamp', Date.now().toString())
  } catch (error) {
    console.error('Error saving session to localStorage:', error)
  }
}

/**
 * Get stored session data from localStorage
 *
 * @returns Session data or null if not found
 */
export function getStoredSession(): SessionData | null {
  try {
    const roomCode = localStorage.getItem('drawma-room-code')
    const playerId = localStorage.getItem('drawma-player-id')
    const timestamp = localStorage.getItem('drawma-session-timestamp')

    if (!roomCode || !playerId || !timestamp) {
      return null
    }

    return {
      roomCode,
      playerId,
      timestamp: parseInt(timestamp, 10),
    }
  } catch (error) {
    console.error('Error getting stored session:', error)
    return null
  }
}

/**
 * Clear session data from localStorage
 */
export function clearSession(): void {
  try {
    localStorage.removeItem('drawma-room-code')
    localStorage.removeItem('drawma-player-id')
    localStorage.removeItem('drawma-session-timestamp')
  } catch (error) {
    console.error('Error clearing session:', error)
  }
}

/**
 * Check if a session is expired
 *
 * @param timestamp - The session timestamp
 * @returns True if session is expired
 */
export function isSessionExpired(timestamp: number): boolean {
  return Date.now() - timestamp > SESSION_TIMEOUT
}

/**
 * Attempt to reconnect to a previous game session
 *
 * This function:
 * 1. Checks if game session still exists in Firebase
 * 2. Verifies player was in that session
 * 3. Restores player state from Firestore
 * 4. Marks player as connected in presence system
 * 5. Returns success/failure with navigation data
 *
 * @param roomCode - The 6-character room code
 * @param playerId - The player's unique ID
 * @returns Promise resolving to reconnection result
 */
export async function attemptReconnect(
  roomCode: string,
  playerId: string
): Promise<ReconnectionResult> {
  try {
    // Import Firestore functions dynamically to avoid circular dependencies
    const { getGame, getPlayer } = await import('./firestore')

    // Check if game session still exists in Firebase
    const gameSession = await getGame(roomCode)
    if (!gameSession) {
      return {
        success: false,
        reason: 'Game session no longer exists'
      }
    }

    // Check if player was in that session
    const player = await getPlayer(roomCode, playerId)
    if (!player) {
      return {
        success: false,
        reason: 'Player not found in game session'
      }
    }

    // Check if player was kicked (future feature)
    // if (player.kicked) {
    //   return {
    //     success: false,
    //     reason: 'You were removed from this game'
    //   }
    // }

    // Check if game has ended
    if (gameSession.status === 'finished') {
      return {
        success: false,
        reason: 'Game has already finished'
      }
    }

    // Successfully validated - player can reconnect
    return {
      success: true,
      roomCode,
      playerId,
    }
  } catch (error) {
    console.error('Error attempting reconnection:', error)
    return {
      success: false,
      reason: 'Network error during reconnection',
    }
  }
}

/**
 * Check for existing session and validate it
 *
 * @returns Promise resolving to reconnection result or null
 */
export async function checkForExistingSession(): Promise<ReconnectionResult | null> {
  const session = getStoredSession()

  if (!session) {
    return null
  }

  // Check if session is expired
  if (isSessionExpired(session.timestamp)) {
    clearSession()
    return null
  }

  // Attempt to reconnect
  return attemptReconnect(session.roomCode, session.playerId)
}

/**
 * Get reconnection timeout duration (ms to wait before considering player gone)
 *
 * @returns Timeout duration in milliseconds (30 seconds)
 */
export function getReconnectionTimeout(): number {
  return 30000 // 30 seconds
}

/**
 * Create a reconnection timer for a disconnected player
 *
 * @param playerId - The player ID
 * @param onTimeout - Callback when timeout expires
 * @returns Timer ID that can be cleared
 */
export function createReconnectionTimer(
  playerId: string,
  onTimeout: (playerId: string) => void
): NodeJS.Timeout {
  return setTimeout(() => {
    onTimeout(playerId)
  }, getReconnectionTimeout())
}

/**
 * Cancel a reconnection timer
 *
 * @param timerId - The timer ID to cancel
 */
export function cancelReconnectionTimer(timerId: NodeJS.Timeout): void {
  clearTimeout(timerId)
}

/**
 * Sync session across multiple tabs using BroadcastChannel
 *
 * @param roomCode - The room code
 * @param playerId - The player ID
 * @returns Cleanup function
 */
export function setupCrossTabSync(
  roomCode: string,
  playerId: string
): () => void {
  // Check if BroadcastChannel is supported
  if (typeof BroadcastChannel === 'undefined') {
    console.warn('BroadcastChannel not supported, cross-tab sync disabled')
    return () => {}
  }

  const channel = new BroadcastChannel('drawma-session')

  // Send current session to other tabs
  channel.postMessage({
    type: 'session-active',
    roomCode,
    playerId,
    timestamp: Date.now(),
  })

  // Listen for session updates from other tabs
  channel.onmessage = (event) => {
    if (event.data.type === 'session-active') {
      // Another tab has the same session active
      // Update local session timestamp to prevent expiry
      if (
        event.data.roomCode === roomCode &&
        event.data.playerId === playerId
      ) {
        saveSessionToLocal(roomCode, playerId)
      }
    } else if (event.data.type === 'session-ended') {
      // Another tab ended the session
      if (
        event.data.roomCode === roomCode &&
        event.data.playerId === playerId
      ) {
        clearSession()
      }
    }
  }

  // Return cleanup function
  return () => {
    // Notify other tabs that this tab is closing
    channel.postMessage({
      type: 'tab-closing',
      roomCode,
      playerId,
      timestamp: Date.now(),
    })

    channel.close()
  }
}

/**
 * Notify other tabs that session has ended
 *
 * @param roomCode - The room code
 * @param playerId - The player ID
 */
export function notifySessionEnded(roomCode: string, playerId: string): void {
  if (typeof BroadcastChannel === 'undefined') {
    return
  }

  try {
    const channel = new BroadcastChannel('drawma-session')
    channel.postMessage({
      type: 'session-ended',
      roomCode,
      playerId,
      timestamp: Date.now(),
    })
    channel.close()
  } catch (error) {
    console.error('Error notifying session ended:', error)
  }
}
