import { create } from 'zustand'
import { devtools, persist } from 'zustand/middleware'
import type { Player } from '../types'

/**
 * Player Store State Interface
 * Manages all players in the game session and the local player's data
 */
interface PlayerState {
  // Local player (the current user)
  localPlayer: Player | null

  // All players in the game (including local player)
  players: Player[]

  // Players who joined but are spectating (game already started)
  spectators: Player[]
}

/**
 * Player Store Actions Interface
 */
interface PlayerActions {
  /**
   * Set the local player (current user)
   * @param player - The player object
   */
  setLocalPlayer: (player: Player) => void

  /**
   * Update local player's name
   * @param name - New player name
   */
  updateLocalPlayerName: (name: string) => void

  /**
   * Update local player's avatar
   * @param avatar - Base64 encoded avatar image
   */
  updateLocalPlayerAvatar: (avatar: string) => void

  /**
   * Add a player to the game session
   * @param player - The player to add
   */
  addPlayer: (player: Player) => void

  /**
   * Remove a player from the game
   * @param playerId - The player ID to remove
   */
  removePlayer: (playerId: string) => void

  /**
   * Update a player's score
   * @param playerId - The player ID
   * @param points - Points to add (can be negative)
   */
  updatePlayerScore: (playerId: string, points: number) => void

  /**
   * Set a player's connection status
   * @param playerId - The player ID
   * @param connected - Connection status
   */
  setPlayerConnection: (playerId: string, connected: boolean) => void

  /**
   * Set the host for the game
   * @param playerId - The player ID to make host
   */
  setHost: (playerId: string) => void

  /**
   * Assign a random unused color to a player
   * @param usedColorsSet - Optional set of colors already in use (fetched from Firebase)
   * @returns A hex color code
   */
  assignPlayerColor: (usedColorsSet?: Set<string>) => string

  /**
   * Get sorted players by score (descending)
   * @returns Array of players sorted by score
   */
  getLeaderboard: () => Player[]

  /**
   * Get connected players (excluding disconnected)
   * @returns Array of connected players
   */
  getConnectedPlayers: () => Player[]

  /**
   * Get the current drawer
   * @param drawerId - The drawer's player ID
   * @returns The drawer player object or null
   */
  getDrawer: (drawerId: string) => Player | null

  /**
   * Randomize player order for turn taking
   * @returns Array of player IDs in random order
   */
  generateTurnOrder: () => string[]

  /**
   * Update all players from Firebase snapshot
   * @param players - Array of all players
   */
  updatePlayersFromFirebase: (players: Player[]) => void

  /**
   * Add a spectator to the game
   * @param spectator - The spectator player object
   */
  addSpectator: (spectator: Player) => void

  /**
   * Remove a spectator from the game
   * @param spectatorId - The spectator ID to remove
   */
  removeSpectator: (spectatorId: string) => void

  /**
   * Get spectator count
   * @returns Number of spectators
   */
  getSpectatorCount: () => number

  /**
   * Get all spectators
   * @returns Array of spectator players
   */
  getSpectators: () => Player[]

  /**
   * Get disconnected players
   * @returns Array of disconnected players
   */
  getDisconnectedPlayers: () => Player[]

  /**
   * Reset player store (keeps local player)
   */
  reset: () => void

  /**
   * Full reset including local player
   */
  resetAll: () => void
}

/**
 * Combined Player Store Type
 */
type PlayerStore = PlayerState & PlayerActions

/**
 * Initial state
 */
const initialState: PlayerState = {
  localPlayer: null,
  players: [],
  spectators: [],
}

/**
 * Available player colors
 * Vibrant, distinguishable colors for up to 30 players
 */
const PLAYER_COLORS = [
  '#FF6B6B', // Red
  '#4ECDC4', // Teal
  '#45B7D1', // Blue
  '#FFA07A', // Coral
  '#98D8C8', // Mint
  '#F7DC6F', // Yellow
  '#BB8FCE', // Purple
  '#85C1E2', // Sky Blue
  '#F8B739', // Orange
  '#52B788', // Green
  '#E63946', // Dark Red
  '#A8DADC', // Powder Blue
  '#F4A261', // Sandy Brown
  '#2A9D8F', // Dark Teal
  '#E76F51', // Terra Cotta
  '#8338EC', // Violet
  '#FF006E', // Hot Pink
  '#FFBE0B', // Gold
  '#06FFA5', // Neon Green
  '#3A86FF', // Bright Blue
  '#FB5607', // Burnt Orange
  '#D62828', // Crimson
  '#023E8A', // Navy
  '#90E0EF', // Light Blue
  '#00B4D8', // Cerulean
  '#C77DFF', // Light Purple
  '#7209B7', // Deep Purple
  '#F72585', // Magenta
  '#06D6A0', // Seafoam
  '#EF476F', // Rose
]

/**
 * Shuffle array using Fisher-Yates algorithm
 */
function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled
}

/**
 * Main Player Store
 * Manages player list, scores, and local player data
 *
 * Features:
 * - Local player persisted to localStorage
 * - Color assignment system
 * - Score management
 * - Connection status tracking
 * - Turn order generation
 *
 * Integration Notes:
 * - Firebase should sync players array
 * - Local player is stored client-side only
 * - Score updates should be pushed to Firebase
 */
export const usePlayerStore = create<PlayerStore>()(
  devtools(
    persist(
      (set, get) => ({
        ...initialState,

        setLocalPlayer: (player: Player) => {
          set({ localPlayer: player }, false, 'player/setLocal')
        },

        updateLocalPlayerName: (name: string) => {
          const { localPlayer } = get()
          if (!localPlayer) return

          const updated = { ...localPlayer, name }

          set({ localPlayer: updated }, false, 'player/updateName')

          // TODO: Sync to Firebase
          // await firebaseService.updatePlayer(updated)
        },

        updateLocalPlayerAvatar: (avatar: string) => {
          const { localPlayer } = get()
          if (!localPlayer) return

          const updated = { ...localPlayer, avatar }

          set({ localPlayer: updated }, false, 'player/updateAvatar')

          // TODO: Sync to Firebase
          // await firebaseService.updatePlayer(updated)
        },

        addPlayer: (player: Player) => {
          const { players } = get()

          // Check if player already exists
          const exists = players.some((p) => p.id === player.id)
          if (exists) {
            console.warn('Player already exists:', player.id)
            return
          }

          set({
            players: [...players, player],
          }, false, 'player/add')
        },

        removePlayer: (playerId: string) => {
          const { players, spectators } = get()

          set({
            players: players.filter((p) => p.id !== playerId),
            spectators: spectators.filter((p) => p.id !== playerId),
          }, false, 'player/remove')
        },

        updatePlayerScore: (playerId: string, points: number) => {
          const { players } = get()

          const updated = players.map((player) =>
            player.id === playerId
              ? { ...player, score: player.score + points }
              : player
          )

          set({ players: updated }, false, 'player/updateScore')

          // TODO: Sync to Firebase
          // await firebaseService.updatePlayerScore(playerId, points)
        },

        setPlayerConnection: (playerId: string, connected: boolean) => {
          const { players } = get()

          const updated = players.map((player) =>
            player.id === playerId
              ? { ...player, connected }
              : player
          )

          set({ players: updated }, false, 'player/setConnection')
        },

        setHost: (playerId: string) => {
          const { players } = get()

          const updated = players.map((player) => ({
            ...player,
            isHost: player.id === playerId,
          }))

          set({ players: updated }, false, 'player/setHost')
        },

        assignPlayerColor: (usedColorsSet?: Set<string>) => {
          // Use provided set of used colors, or fall back to checking players in store
          const usedColors = usedColorsSet || new Set(get().players.map((p) => p.color))

          // Find first unused color
          const availableColor = PLAYER_COLORS.find((color) => !usedColors.has(color))

          // If all colors used, return a random one (edge case with 30+ players)
          return availableColor || PLAYER_COLORS[Math.floor(Math.random() * PLAYER_COLORS.length)]
        },

        getLeaderboard: () => {
          const { players } = get()

          return [...players].sort((a, b) => b.score - a.score)
        },

        getConnectedPlayers: () => {
          const { players } = get()

          return players.filter((p) => p.connected && !p.isSpectator)
        },

        getDrawer: (drawerId: string) => {
          const { players } = get()

          return players.find((p) => p.id === drawerId) || null
        },

        generateTurnOrder: () => {
          const connectedPlayers = get().getConnectedPlayers()

          // Shuffle connected non-spectator players
          const shuffled = shuffleArray(connectedPlayers)

          return shuffled.map((p) => p.id)
        },

        updatePlayersFromFirebase: (players: Player[]) => {
          set({ players }, false, 'player/updateFromFirebase')
        },

        addSpectator: (spectator: Player) => {
          const { spectators } = get()

          // Check if spectator already exists
          const exists = spectators.some((s) => s.id === spectator.id)
          if (exists) {
            console.warn('Spectator already exists:', spectator.id)
            return
          }

          set({
            spectators: [...spectators, spectator],
          }, false, 'player/addSpectator')
        },

        removeSpectator: (spectatorId: string) => {
          const { spectators } = get()

          set({
            spectators: spectators.filter((s) => s.id !== spectatorId),
          }, false, 'player/removeSpectator')
        },

        getSpectatorCount: () => {
          return get().spectators.length
        },

        getSpectators: () => {
          return get().spectators
        },

        getDisconnectedPlayers: () => {
          const { players } = get()

          return players.filter((p) => !p.connected && !p.isSpectator)
        },

        reset: () => {
          set({
            players: [],
            spectators: [],
          }, false, 'player/reset')
        },

        resetAll: () => {
          set(initialState, false, 'player/resetAll')
        },
      }),
      {
        name: 'player-storage',
        // Only persist local player data
        partialize: (state) => ({
          localPlayer: state.localPlayer,
        }),
      }
    ),
    { name: 'PlayerStore' }
  )
)

/**
 * Selector hooks for optimal performance
 */

/** Get local player */
export const useLocalPlayer = () => usePlayerStore((state) => state.localPlayer)

/** Get all players */
export const usePlayers = () => usePlayerStore((state) => state.players)

/** Get leaderboard (sorted by score) */
export const useLeaderboard = () => usePlayerStore((state) => state.getLeaderboard())

/** Get connected players count */
export const usePlayerCount = () => usePlayerStore((state) => state.getConnectedPlayers().length)

/** Get specific player by ID */
export const usePlayer = (playerId: string | null) =>
  usePlayerStore((state) => {
    if (!playerId) return null
    return state.players.find((p) => p.id === playerId) || null
  })

/** Check if local player is host */
export const useIsLocalPlayerHost = () =>
  usePlayerStore((state) => state.localPlayer?.isHost || false)

/** Get player colors (for UI display) */
export const usePlayerColors = () =>
  usePlayerStore((state) => {
    const colors: Record<string, string> = {}
    state.players.forEach((player) => {
      colors[player.id] = player.color
    })
    return colors
  })

/** Get all spectators */
export const useSpectators = () => usePlayerStore((state) => state.spectators)

/** Get spectator count */
export const useSpectatorCount = () => usePlayerStore((state) => state.spectators.length)

/** Get disconnected players */
export const useDisconnectedPlayers = () =>
  usePlayerStore((state) => state.getDisconnectedPlayers())
