import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import type { GamePhase, GameSettings, GameSession } from '../types'
import {
  createGame as firebaseCreateGame,
  getGame,
  assignPromptsToPlayers,
  createMultiPlayerRound,
} from '../services/firestore'

/**
 * Game Store State Interface
 * Manages the core game session state, phase transitions, and timer logic
 */
interface GameState {
  // Core game session data
  roomCode: string | null
  phase: GamePhase
  currentRound: number
  settings: GameSettings
  timer: number
  timerActive: boolean
  usedPrompts: string[]
  hostId: string | null

  // Multi-player state
  /**
   * Current round's prompt assignments (playerId -> prompt text)
   * Each player has a unique prompt in simultaneous drawing mode
   */
  roundPrompts: Record<string, string>

  /**
   * Player IDs participating in the current round
   * Excludes spectators
   */
  activePlayers: string[]

  // Game status
  isGameActive: boolean
  isHost: boolean

  // Timer warning flag (triggers UI changes at 10 seconds)
  isTimerWarning: boolean

  // DEPRECATED FIELDS - Maintained for backwards compatibility during migration
  /** @deprecated Use roundPrompts instead - no single drawer in simultaneous mode */
  currentDrawerId: string | null
  /** @deprecated Use roundPrompts[playerId] instead */
  currentPrompt: string | null
  /** @deprecated No turn order in simultaneous mode */
  playerOrder: string[]
}

/**
 * Game Store Actions Interface
 * All state mutations and game logic operations
 */
interface GameActions {
  /**
   * Creates a new game session with the provided settings
   * @param hostId - The player ID of the game host
   * @param settings - Game configuration (rounds, drawTime, guessTime)
   * @returns The generated room code
   */
  createGame: (hostId: string, settings: GameSettings) => Promise<string>

  /**
   * Join an existing game session
   * @param roomCode - The 6-character room code
   * @returns True if successful, false if room doesn't exist
   */
  joinGame: (roomCode: string) => Promise<boolean>

  /**
   * Start the game (transition from lobby to drawing phase)
   * Requires host privileges and minimum 2 players
   * Assigns unique prompts to all active players
   */
  startGame: (playerIds: string[]) => Promise<void>

  /**
   * Advance to the next game phase
   * Handles all phase transition logic and timer resets
   */
  nextPhase: () => Promise<void>

  /**
   * Set the countdown timer value
   * @param seconds - Time remaining in seconds
   */
  setTimer: (seconds: number) => void

  /**
   * Start the countdown timer
   * Auto-advances phase when timer reaches 0
   */
  startTimer: () => void

  /**
   * Stop the countdown timer
   */
  stopTimer: () => void

  /**
   * Advance to the next round
   * Assigns new prompts to all players and resets to drawing phase
   * @param playerIds - Active player IDs for the new round
   */
  advanceRound: (playerIds: string[]) => Promise<void>

  /**
   * Get the current player's prompt
   * @param playerId - The player ID
   * @returns The prompt text for this player, or null if not found
   */
  getMyPrompt: (playerId: string) => string | null

  /**
   * Set active players for the current round
   * @param playerIds - Array of active player IDs (excludes spectators)
   */
  setActivePlayers: (playerIds: string[]) => void

  /**
   * @deprecated Use getMyPrompt(playerId) instead
   */
  setPrompt: (prompt: string) => void

  /**
   * @deprecated No turn order in simultaneous mode
   */
  setPlayerOrder: (order: string[]) => void

  /**
   * Update game state from Firebase snapshot
   * @param session - The game session data from Firebase
   */
  updateFromFirebase: (session: GameSession) => void

  /**
   * Handle drawer disconnect mid-round
   * Skips to next drawer after timeout if no reconnection
   */
  handleDrawerDisconnect: () => void

  /**
   * Reset the game store to initial state
   */
  reset: () => void
}

/**
 * Combined Game Store Type
 */
type GameStore = GameState & GameActions

/**
 * Default game settings
 */
const DEFAULT_SETTINGS: GameSettings = {
  rounds: 3,
  drawTime: 90,
  guessTime: 45,
}

/**
 * Initial game state
 */
const initialState: GameState = {
  roomCode: null,
  phase: 'lobby',
  currentRound: 0,
  settings: DEFAULT_SETTINGS,
  timer: 0,
  timerActive: false,
  usedPrompts: [],
  hostId: null,
  roundPrompts: {},
  activePlayers: [],
  isGameActive: false,
  isHost: false,
  isTimerWarning: false,
  // Deprecated fields
  currentDrawerId: null,
  currentPrompt: null,
  playerOrder: [],
}

/**
 * Timer interval ID for cleanup
 */
let timerInterval: NodeJS.Timeout | null = null

// Note: Room code generation now handled by Firebase service

/**
 * Get the timer duration for the current phase
 */
function getTimerForPhase(phase: GamePhase, settings: GameSettings): number {
  switch (phase) {
    case 'drawing':
      return settings.drawTime
    case 'submitting':
      return 30 // Fixed 30 seconds for submitting fake answers
    case 'guessing':
      return settings.guessTime
    case 'recap':
      return 15 // Fixed 15 seconds for recap
    default:
      return 0
  }
}

/**
 * Main Game Store
 * Manages game session lifecycle, phase transitions, and timer logic
 *
 * Integration Notes:
 * - Firebase service methods should be called from actions
 * - Timer uses local countdown but syncs critical transitions to Firebase
 * - Phase transitions must be atomic to prevent race conditions
 */
export const useGameStore = create<GameStore>()(
  devtools(
    (set, get) => ({
      ...initialState,

      createGame: async (hostId: string, settings: GameSettings) => {
        // Call Firebase service to create game session
        const roomCode = await firebaseCreateGame(hostId, settings)

        set({
          roomCode,
          settings,
          hostId,
          isHost: true,
          phase: 'lobby',
          currentRound: 0,
        }, false, 'game/create')

        return roomCode
      },

      joinGame: async (roomCode: string) => {
        // Call Firebase service to check if game exists
        const session = await getGame(roomCode)
        if (!session) return false

        // Set room code and game data
        set({
          roomCode,
          isHost: false,
          settings: session.settings,
          hostId: session.hostId,
        }, false, 'game/join')

        return true
      },

      startGame: async (playerIds: string[]) => {
        const state = get()

        if (!state.isHost) {
          console.error('Only the host can start the game')
          return
        }

        if (playerIds.length < 2) {
          console.error('Need at least 2 players to start')
          return
        }

        if (!state.roomCode) {
          console.error('No room code available')
          return
        }

        try {
          // Assign unique prompts to all players
          const promptAssignments = await assignPromptsToPlayers(
            state.roomCode,
            playerIds
          )

          // Create the first round with multi-player structure
          await createMultiPlayerRound(state.roomCode, 1, promptAssignments)

          // Update local state
          set({
            phase: 'drawing',
            currentRound: 1,
            roundPrompts: promptAssignments,
            activePlayers: playerIds,
            isGameActive: true,
            timer: state.settings.drawTime,
            // Update deprecated field for backwards compatibility
            currentDrawerId: playerIds[0],
          }, false, 'game/start')

          // Start the timer
          get().startTimer()
        } catch (error) {
          console.error('Failed to start game:', error)
          throw error
        }
      },

      nextPhase: async () => {
        const state = get()
        const phaseOrder: GamePhase[] = ['lobby', 'drawing', 'submitting', 'guessing', 'recap']

        // Stop current timer
        get().stopTimer()

        let nextPhase: GamePhase

        // Determine next phase
        if (state.phase === 'recap') {
          // Check if game should end
          if (state.currentRound >= state.settings.rounds) {
            nextPhase = 'final'
          } else {
            // Advance to next round
            // Note: advanceRound needs playerIds, components should handle this
            console.warn('nextPhase called from recap - advanceRound should be called explicitly with playerIds')
            return
          }
        } else if (state.phase === 'final') {
          // Game is over, don't advance
          return
        } else {
          // Normal phase progression
          const currentIndex = phaseOrder.indexOf(state.phase)
          nextPhase = phaseOrder[currentIndex + 1] || state.phase
        }

        // Set new phase and timer
        const newTimer = getTimerForPhase(nextPhase, state.settings)

        set({
          phase: nextPhase,
          timer: newTimer,
          isTimerWarning: false,
        }, false, 'game/nextPhase')

        // Start timer for phases that need it
        if (['drawing', 'submitting', 'guessing', 'recap'].includes(nextPhase)) {
          get().startTimer()
        }

        // TODO: Sync phase change to Firebase
        // await updateGamePhase(state.roomCode!, nextPhase)
      },

      setTimer: (seconds: number) => {
        set({
          timer: seconds,
          isTimerWarning: seconds <= 10 && seconds > 0,
        }, false, 'game/setTimer')
      },

      startTimer: () => {
        // Clear any existing timer
        if (timerInterval) {
          clearInterval(timerInterval)
        }

        set({ timerActive: true }, false, 'game/startTimer')

        // Start countdown
        timerInterval = setInterval(() => {
          const currentState = get()

          if (currentState.timer <= 0) {
            // Timer expired, auto-advance
            get().stopTimer()
            get().nextPhase()
          } else {
            // Decrement timer
            get().setTimer(currentState.timer - 1)
          }
        }, 1000)
      },

      stopTimer: () => {
        if (timerInterval) {
          clearInterval(timerInterval)
          timerInterval = null
        }

        set({ timerActive: false }, false, 'game/stopTimer')
      },

      advanceRound: async (playerIds: string[]) => {
        const state = get()

        if (!state.roomCode) {
          console.error('No room code available')
          return
        }

        const nextRoundNumber = state.currentRound + 1

        try {
          // Assign new unique prompts to all players
          const promptAssignments = await assignPromptsToPlayers(
            state.roomCode,
            playerIds
          )

          // Create the new round
          await createMultiPlayerRound(
            state.roomCode,
            nextRoundNumber,
            promptAssignments
          )

          // Update local state
          set({
            phase: 'drawing',
            currentRound: nextRoundNumber,
            roundPrompts: promptAssignments,
            activePlayers: playerIds,
            timer: state.settings.drawTime,
            isTimerWarning: false,
            // Update deprecated fields for backwards compatibility
            currentDrawerId: playerIds[0],
            currentPrompt: null,
          }, false, 'game/advanceRound')

          // Start timer for drawing phase
          get().startTimer()
        } catch (error) {
          console.error('Failed to advance round:', error)
          throw error
        }
      },

      getMyPrompt: (playerId: string) => {
        const state = get()
        return state.roundPrompts[playerId] || null
      },

      setActivePlayers: (playerIds: string[]) => {
        set({
          activePlayers: playerIds,
        }, false, 'game/setActivePlayers')
      },

      setPrompt: (prompt: string) => {
        const state = get()

        set({
          currentPrompt: prompt,
          usedPrompts: [...state.usedPrompts, prompt],
        }, false, 'game/setPrompt')
      },

      setPlayerOrder: (order: string[]) => {
        set({
          playerOrder: order,
        }, false, 'game/setPlayerOrder')
      },

      updateFromFirebase: (session: GameSession) => {
        set({
          roomCode: session.roomCode,
          hostId: session.hostId,
          settings: session.settings,
          currentRound: session.currentRound,
          phase: session.currentPhase,
          usedPrompts: session.usedPrompts,
          // Backwards compatibility with deprecated fields
          currentDrawerId: session.currentDrawerId || null,
          currentPrompt: session.currentPrompt || null,
          playerOrder: session.playerOrder || [],
        }, false, 'game/updateFromFirebase')
      },

      handleDrawerDisconnect: () => {
        const state = get()

        // Only handle during active drawing phases
        if (!['drawing', 'submitting'].includes(state.phase)) {
          return
        }

        console.warn('Player disconnected during drawing phase')

        // In simultaneous drawing mode, one player disconnecting doesn't stop the game
        // The game continues with remaining players
        // Components should handle player disconnection by filtering out disconnected players

        // Stop current timer
        get().stopTimer()

        // TODO: Handle player disconnect appropriately
        // Option 1: Continue with remaining players (recommended)
        // Option 2: Restart round with remaining players
        // This should be implemented based on game design decisions

        // TODO: Send toast notification
        // toast.warning('[Player] disconnected.')

        // TODO: Sync to Firebase
        // await updatePlayerConnection(state.roomCode!, playerId, false)
      },

      reset: () => {
        // Stop any active timer
        get().stopTimer()

        set(initialState, false, 'game/reset')
      },
    }),
    { name: 'GameStore' }
  )
)

/**
 * Selector hooks for optimal performance
 * These prevent unnecessary re-renders by selecting only needed state
 */

/** Get current game phase */
export const useGamePhase = () => useGameStore((state) => state.phase)

/** Get current round number */
export const useCurrentRound = () => useGameStore((state) => state.currentRound)

/** Get current drawer ID */
export const useCurrentDrawer = () => useGameStore((state) => state.currentDrawerId)

/** Get room code */
export const useRoomCode = () => useGameStore((state) => state.roomCode)

/** Get timer state */
export const useTimer = () => useGameStore((state) => ({
  timer: state.timer,
  isActive: state.timerActive,
  isWarning: state.isTimerWarning,
}))

/** Get game settings */
export const useGameSettings = () => useGameStore((state) => state.settings)

/** Get if current user is host */
export const useIsHost = () => useGameStore((state) => state.isHost)

/** Get game active status */
export const useIsGameActive = () => useGameStore((state) => state.isGameActive)

/** Get current prompt */
export const useCurrentPrompt = () => useGameStore((state) => state.currentPrompt)

/** Get all round prompts (playerId -> prompt) */
export const useRoundPrompts = () => useGameStore((state) => state.roundPrompts)

/** Get active players for current round */
export const useActivePlayers = () => useGameStore((state) => state.activePlayers)

/**
 * Get the prompt for a specific player
 * @param playerId - The player ID
 */
export const usePlayerPrompt = (playerId: string) =>
  useGameStore((state) => state.roundPrompts[playerId] || null)
