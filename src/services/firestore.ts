/**
 * Firestore Service - Game State Management
 *
 * This service handles all Firestore operations for Drawma:
 * - Game session CRUD operations
 * - Player management
 * - Round data management (supports both single-drawer and multi-player modes)
 * - Real-time subscriptions
 *
 * Collections:
 * - /games/{roomCode}: Game session data
 * - /games/{roomCode}/players/{playerId}: Player data
 * - /games/{roomCode}/rounds/{roundNumber}: Round data
 *
 * NOTE: This service is transitioning from turn-based to simultaneous drawing.
 * Some functions support both modes for backwards compatibility.
 */

import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  writeBatch,
  Unsubscribe,
  serverTimestamp,
  increment,
} from 'firebase/firestore'
import { db } from '../lib/firebase'
import { getRandomPrompts } from './prompts'
import type {
  GameSession,
  GameSettings,
  Player,
  Round,
  GamePhase,
} from '../types'

/**
 * Generates a random 6-character room code (uppercase letters and numbers)
 */
function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789' // Excludes confusing chars like I, O, 0, 1
  let code = ''
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return code
}

/**
 * Creates a new game session with a unique room code
 * NOTE: This only creates the game session. The host must be added as a player
 * separately via joinGame() or addPlayerToGame()
 *
 * @param hostId - The player ID of the game host
 * @param settings - Game configuration (rounds, draw time, guess time)
 * @returns The generated room code
 * @throws Error if room code generation fails after multiple attempts
 */
export async function createGame(
  hostId: string,
  settings: GameSettings
): Promise<string> {
  // Try to generate a unique room code (max 10 attempts)
  let roomCode = ''
  let attempts = 0
  const maxAttempts = 10

  while (attempts < maxAttempts) {
    roomCode = generateRoomCode()
    const gameRef = doc(db, 'games', roomCode)
    const gameSnap = await getDoc(gameRef)

    if (!gameSnap.exists()) {
      break // Found a unique code
    }

    attempts++
  }

  if (attempts === maxAttempts) {
    throw new Error('Failed to generate unique room code')
  }

  // Create the game session
  const gameSession: GameSession = {
    roomCode,
    hostId,
    status: 'lobby',
    settings,
    currentRound: 0,
    currentPhase: 'lobby',
    currentDrawerId: '',
    currentPrompt: '',
    usedPrompts: [],
    createdAt: Date.now(),
    playerOrder: [],
  }

  const gameRef = doc(db, 'games', roomCode)
  await setDoc(gameRef, gameSession)

  return roomCode
}

/**
 * Adds a player to an existing game session (for both host and joining players)
 * This should be called after the player completes avatar creation
 *
 * @param roomCode - The 6-character room code
 * @param player - Player data (must include all required fields)
 * @throws Error if game doesn't exist, is full, or has already started
 */
export async function addPlayerToGame(
  roomCode: string,
  player: Player
): Promise<void> {
  const gameRef = doc(db, 'games', roomCode)
  const gameSnap = await getDoc(gameRef)

  if (!gameSnap.exists()) {
    throw new Error('Game not found')
  }

  const game = gameSnap.data() as GameSession

  // Check if game has already started
  if (game.status !== 'lobby') {
    throw new Error('Game has already started')
  }

  // Check current player count
  const playersRef = collection(db, 'games', roomCode, 'players')
  const playersSnap = await getDocs(playersRef)

  if (playersSnap.size >= 30) {
    throw new Error('Game is full (max 30 players)')
  }

  // Add player to subcollection
  const playerRef = doc(db, 'games', roomCode, 'players', player.id)
  await setDoc(playerRef, {
    ...player,
    joinedAt: serverTimestamp(),
  })

  // Update player order in game session
  await updateDoc(gameRef, {
    playerOrder: [...(game.playerOrder || []), player.id],
  })
}

/**
 * Adds a player to an existing game session
 *
 * @param roomCode - The 6-character room code
 * @param player - Player data
 * @throws Error if game doesn't exist, is full, or has already started
 */
export async function joinGame(
  roomCode: string,
  player: Player
): Promise<void> {
  const gameRef = doc(db, 'games', roomCode)
  const gameSnap = await getDoc(gameRef)

  if (!gameSnap.exists()) {
    throw new Error('Game not found')
  }

  const game = gameSnap.data() as GameSession

  // Check if game has already started
  if (game.status !== 'lobby') {
    throw new Error('Game has already started')
  }

  // Check current player count
  const playersRef = collection(db, 'games', roomCode, 'players')
  const playersSnap = await getDocs(playersRef)

  if (playersSnap.size >= 30) {
    throw new Error('Game is full (max 30 players)')
  }

  // Add player to subcollection
  const playerRef = doc(db, 'games', roomCode, 'players', player.id)
  await setDoc(playerRef, {
    ...player,
    joinedAt: serverTimestamp(),
  })

  // Update player order in game session
  await updateDoc(gameRef, {
    playerOrder: [...(game.playerOrder || []), player.id],
  })
}

/**
 * Removes a player from a game session
 *
 * @param roomCode - The 6-character room code
 * @param playerId - Player ID to remove
 */
export async function leaveGame(
  roomCode: string,
  playerId: string
): Promise<void> {
  const gameRef = doc(db, 'games', roomCode)
  const playerRef = doc(db, 'games', roomCode, 'players', playerId)

  // Remove player document
  await deleteDoc(playerRef)

  // Remove from player order
  const gameSnap = await getDoc(gameRef)
  if (gameSnap.exists()) {
    const game = gameSnap.data() as GameSession
    await updateDoc(gameRef, {
      playerOrder: (game.playerOrder || []).filter((id) => id !== playerId),
    })

    // If host left, assign new host or delete game if no players remain
    if (game.hostId === playerId) {
      const playersSnap = await getDocs(
        collection(db, 'games', roomCode, 'players')
      )
      if (playersSnap.size > 0) {
        // Assign first remaining player as host
        const newHostId = playersSnap.docs[0].id
        await updateDoc(gameRef, { hostId: newHostId })
        await updateDoc(playersSnap.docs[0].ref, { isHost: true })
      } else {
        // No players left, delete the game
        await deleteDoc(gameRef)
      }
    }
  }
}

/**
 * Updates the game phase
 *
 * @param roomCode - The 6-character room code
 * @param phase - New game phase
 */
export async function updateGamePhase(
  roomCode: string,
  phase: GamePhase
): Promise<void> {
  const gameRef = doc(db, 'games', roomCode)

  // Map GamePhase to game status
  let status: 'lobby' | 'playing' | 'finished' = 'playing'
  if (phase === 'lobby') status = 'lobby'
  if (phase === 'final') status = 'finished'

  await updateDoc(gameRef, { status })
}

/**
 * Starts a new round with the specified drawer and prompt
 *
 * @param roomCode - The 6-character room code
 * @param roundNumber - Round number (1-based)
 * @param drawerId - Player ID of the drawer
 * @param prompt - The drawing prompt
 */
export async function startRound(
  roomCode: string,
  roundNumber: number,
  drawerId: string,
  prompt: string
): Promise<void> {
  const gameRef = doc(db, 'games', roomCode)

  await updateDoc(gameRef, {
    currentRound: roundNumber,
    currentDrawerId: drawerId,
    currentPrompt: prompt,
  })

  // Create round document (OLD structure for backwards compatibility)
  const round = {
    roundNumber,
    drawerId,
    prompt,
    drawing: '',
    prompts: {},
    drawings: {},
    fakeAnswers: {},
    guesses: {},
    scores: {},
    startedAt: Date.now(),
  }

  const roundRef = doc(db, 'games', roomCode, 'rounds', String(roundNumber))
  await setDoc(roundRef, round)
}

/**
 * Submits a fake answer for the guessing phase
 *
 * @param roomCode - The 6-character room code
 * @param roundNumber - Current round number
 * @param playerId - Player ID submitting the answer
 * @param answer - The fake answer text
 */
export async function submitFakeAnswer(
  roomCode: string,
  roundNumber: number,
  playerId: string,
  answer: string
): Promise<void> {
  const roundRef = doc(db, 'games', roomCode, 'rounds', String(roundNumber))

  await updateDoc(roundRef, {
    [`fakeAnswers.${playerId}`]: answer,
  })
}

/**
 * Submits a guess for the guessing phase
 *
 * @param roomCode - The 6-character room code
 * @param roundNumber - Current round number
 * @param playerId - Player ID making the guess
 * @param answerId - ID of the answer being guessed (player ID for fake, 'real' for correct)
 */
export async function submitGuess(
  roomCode: string,
  roundNumber: number,
  playerId: string,
  answerId: string
): Promise<void> {
  const roundRef = doc(db, 'games', roomCode, 'rounds', String(roundNumber))

  await updateDoc(roundRef, {
    [`guesses.${playerId}`]: answerId,
  })
}

/**
 * Saves the final drawing for a round
 *
 * @param roomCode - The 6-character room code
 * @param roundNumber - Current round number
 * @param drawingData - Base64 encoded image data
 */
export async function saveDrawing(
  roomCode: string,
  roundNumber: number,
  drawingData: string
): Promise<void> {
  const roundRef = doc(db, 'games', roomCode, 'rounds', String(roundNumber))

  await updateDoc(roundRef, {
    drawing: drawingData,
  })
}

/**
 * Updates a player's score (increments by the specified amount)
 *
 * @param roomCode - The 6-character room code
 * @param playerId - Player ID
 * @param scoreToAdd - Points to add to player's score
 */
export async function updatePlayerScore(
  roomCode: string,
  playerId: string,
  scoreToAdd: number
): Promise<void> {
  const playerRef = doc(db, 'games', roomCode, 'players', playerId)

  await updateDoc(playerRef, {
    score: increment(scoreToAdd),
  })
}

/**
 * Records scores for a specific round
 *
 * @param roomCode - The 6-character room code
 * @param roundNumber - Round number
 * @param scores - Map of player IDs to points earned this round
 */
export async function saveRoundScores(
  roomCode: string,
  roundNumber: number,
  scores: Record<string, number>
): Promise<void> {
  const roundRef = doc(db, 'games', roomCode, 'rounds', String(roundNumber))

  await updateDoc(roundRef, {
    scores,
  })

  // Update each player's total score
  const batch = writeBatch(db)

  for (const [playerId, points] of Object.entries(scores)) {
    const playerRef = doc(db, 'games', roomCode, 'players', playerId)
    batch.update(playerRef, {
      score: increment(points),
    })
  }

  await batch.commit()
}

/**
 * Updates a player's connection status
 *
 * @param roomCode - The 6-character room code
 * @param playerId - Player ID
 * @param connected - Connection status
 */
export async function updatePlayerConnection(
  roomCode: string,
  playerId: string,
  connected: boolean
): Promise<void> {
  const playerRef = doc(db, 'games', roomCode, 'players', playerId)

  await updateDoc(playerRef, { connected })
}

/**
 * Retrieves a game session by room code
 *
 * @param roomCode - The 6-character room code
 * @returns Game session data or null if not found
 */
export async function getGame(roomCode: string): Promise<GameSession | null> {
  const gameRef = doc(db, 'games', roomCode)
  const gameSnap = await getDoc(gameRef)

  if (!gameSnap.exists()) {
    return null
  }

  return gameSnap.data() as GameSession
}

/**
 * Retrieves all players in a game
 *
 * @param roomCode - The 6-character room code
 * @returns Array of players
 */
export async function getPlayers(roomCode: string): Promise<Player[]> {
  const playersRef = collection(db, 'games', roomCode, 'players')
  const playersSnap = await getDocs(playersRef)

  return playersSnap.docs.map((doc) => doc.data() as Player)
}

/**
 * Retrieves all colors currently in use by players in a game
 *
 * @param roomCode - The 6-character room code
 * @returns Set of color hex codes currently in use
 */
export async function getUsedColors(roomCode: string): Promise<Set<string>> {
  const players = await getPlayers(roomCode)
  return new Set(players.map((p) => p.color))
}

/**
 * Retrieves a specific player
 *
 * @param roomCode - The 6-character room code
 * @param playerId - Player ID
 * @returns Player data or null if not found
 */
export async function getPlayer(
  roomCode: string,
  playerId: string
): Promise<Player | null> {
  const playerRef = doc(db, 'games', roomCode, 'players', playerId)
  const playerSnap = await getDoc(playerRef)

  if (!playerSnap.exists()) {
    return null
  }

  return playerSnap.data() as Player
}

/**
 * Retrieves round data
 *
 * @param roomCode - The 6-character room code
 * @param roundNumber - Round number
 * @returns Round data or null if not found
 */
export async function getRound(
  roomCode: string,
  roundNumber: number
): Promise<Round | null> {
  const roundRef = doc(db, 'games', roomCode, 'rounds', String(roundNumber))
  const roundSnap = await getDoc(roundRef)

  if (!roundSnap.exists()) {
    return null
  }

  return roundSnap.data() as Round
}

/**
 * Subscribe to real-time updates for a game session
 *
 * @param roomCode - The 6-character room code
 * @param callback - Callback function called when game data changes
 * @returns Unsubscribe function
 */
export function subscribeToGame(
  roomCode: string,
  callback: (game: GameSession | null) => void
): Unsubscribe {
  const gameRef = doc(db, 'games', roomCode)

  return onSnapshot(
    gameRef,
    (snapshot) => {
      if (snapshot.exists()) {
        callback(snapshot.data() as GameSession)
      } else {
        callback(null)
      }
    },
    (error) => {
      console.error('Error subscribing to game:', error)
      callback(null)
    }
  )
}

/**
 * Subscribe to real-time updates for all players in a game
 *
 * @param roomCode - The 6-character room code
 * @param callback - Callback function called when player data changes
 * @returns Unsubscribe function
 */
export function subscribeToPlayers(
  roomCode: string,
  callback: (players: Player[]) => void
): Unsubscribe {
  const playersRef = collection(db, 'games', roomCode, 'players')

  return onSnapshot(
    playersRef,
    (snapshot) => {
      const players = snapshot.docs.map((doc) => doc.data() as Player)
      callback(players)
    },
    (error) => {
      console.error('Error subscribing to players:', error)
      callback([])
    }
  )
}

/**
 * Subscribe to real-time updates for a specific round
 *
 * @param roomCode - The 6-character room code
 * @param roundNumber - Round number
 * @param callback - Callback function called when round data changes
 * @returns Unsubscribe function
 */
export function subscribeToRound(
  roomCode: string,
  roundNumber: number,
  callback: (round: Round | null) => void
): Unsubscribe {
  const roundRef = doc(db, 'games', roomCode, 'rounds', String(roundNumber))

  return onSnapshot(
    roundRef,
    (snapshot) => {
      if (snapshot.exists()) {
        callback(snapshot.data() as Round)
      } else {
        callback(null)
      }
    },
    (error) => {
      console.error('Error subscribing to round:', error)
      callback(null)
    }
  )
}

// ============================================================================
// NEW: Multi-Player Simultaneous Drawing Functions
// These functions support the new simultaneous drawing architecture
// ============================================================================

/**
 * Assigns unique prompts to all players for a round
 * This replaces the single-drawer model with simultaneous drawing
 *
 * @param roomCode - The 6-character room code
 * @param playerIds - Array of player IDs to assign prompts to
 * @returns Promise that resolves to a map of playerId -> prompt text
 * @throws Error if not enough unique prompts are available
 */
export async function assignPromptsToPlayers(
  roomCode: string,
  playerIds: string[]
): Promise<Record<string, string>> {
  try {
    // Get the game to check used prompts
    const game = await getGame(roomCode)
    if (!game) {
      throw new Error('Game not found')
    }

    // Fetch N unique prompts (N = number of players)
    const prompts = await getRandomPrompts(playerIds.length, game.usedPrompts)

    // Create mapping of playerId -> prompt text
    const promptAssignments: Record<string, string> = {}
    playerIds.forEach((playerId, index) => {
      promptAssignments[playerId] = prompts[index].text
    })

    // Update game's used prompts list
    const newUsedPrompts = [...game.usedPrompts, ...prompts.map((p) => p.id)]
    const gameRef = doc(db, 'games', roomCode)
    await updateDoc(gameRef, {
      usedPrompts: newUsedPrompts,
    })

    return promptAssignments
  } catch (error) {
    console.error('Error assigning prompts to players:', error)
    throw error
  }
}

/**
 * Saves all players' completed drawings for a round
 * This stores the final drawings in Firestore for later phases
 *
 * @param roomCode - The 6-character room code
 * @param roundNumber - Current round number
 * @param drawings - Map of playerId -> base64 drawing data
 * @returns Promise that resolves when all drawings are saved
 */
export async function saveRoundDrawings(
  roomCode: string,
  roundNumber: number,
  drawings: Record<string, string>
): Promise<void> {
  try {
    const roundRef = doc(db, 'games', roomCode, 'rounds', String(roundNumber))

    await updateDoc(roundRef, {
      drawings,
    })
  } catch (error) {
    console.error('Error saving round drawings:', error)
    throw error
  }
}

/**
 * Saves a single player's completed drawing for a round
 * Alternative to saveRoundDrawings for incremental saves
 *
 * @param roomCode - The 6-character room code
 * @param roundNumber - Current round number
 * @param playerId - Player ID whose drawing is being saved
 * @param drawingData - Base64 encoded image data
 * @returns Promise that resolves when drawing is saved
 */
export async function savePlayerDrawing(
  roomCode: string,
  roundNumber: number,
  playerId: string,
  drawingData: string
): Promise<void> {
  try {
    const roundRef = doc(db, 'games', roomCode, 'rounds', String(roundNumber))

    await updateDoc(roundRef, {
      [`drawings.${playerId}`]: drawingData,
    })
  } catch (error) {
    console.error('Error saving player drawing:', error)
    throw error
  }
}

/**
 * Submits a fake answer for a specific drawing
 * In multi-player mode, each player submits fake answers for OTHER players' drawings
 *
 * @param roomCode - The 6-character room code
 * @param roundNumber - Current round number
 * @param drawingPlayerId - Player ID whose drawing this answer is for
 * @param submitterId - Player ID submitting the fake answer
 * @param fakeAnswer - The fake answer text
 * @returns Promise that resolves when answer is submitted
 */
export async function submitFakeAnswerForDrawing(
  roomCode: string,
  roundNumber: number,
  drawingPlayerId: string,
  submitterId: string,
  fakeAnswer: string
): Promise<void> {
  try {
    const roundRef = doc(db, 'games', roomCode, 'rounds', String(roundNumber))

    // Path: fakeAnswers.{drawingPlayerId}.{submitterId}
    await updateDoc(roundRef, {
      [`fakeAnswers.${drawingPlayerId}.${submitterId}`]: fakeAnswer,
    })
  } catch (error) {
    console.error('Error submitting fake answer for drawing:', error)
    throw error
  }
}

/**
 * Submits a guess for a specific drawing
 * In multi-player mode, each player guesses for ALL other players' drawings
 *
 * @param roomCode - The 6-character room code
 * @param roundNumber - Current round number
 * @param drawingPlayerId - Player ID whose drawing this guess is for
 * @param guesserId - Player ID making the guess
 * @param answerId - ID of the answer being guessed (e.g., 'real_prompt' or submitterId)
 * @returns Promise that resolves when guess is submitted
 */
export async function submitGuessForDrawing(
  roomCode: string,
  roundNumber: number,
  drawingPlayerId: string,
  guesserId: string,
  answerId: string
): Promise<void> {
  try {
    const roundRef = doc(db, 'games', roomCode, 'rounds', String(roundNumber))

    // Path: guesses.{drawingPlayerId}.{guesserId}
    await updateDoc(roundRef, {
      [`guesses.${drawingPlayerId}.${guesserId}`]: answerId,
    })
  } catch (error) {
    console.error('Error submitting guess for drawing:', error)
    throw error
  }
}

/**
 * Retrieves all drawings for a round
 * Used during submission and guessing phases
 *
 * @param roomCode - The 6-character room code
 * @param roundNumber - Current round number
 * @returns Promise that resolves to map of playerId -> drawing data
 */
export async function getRoundDrawings(
  roomCode: string,
  roundNumber: number
): Promise<Record<string, string>> {
  try {
    const roundRef = doc(db, 'games', roomCode, 'rounds', String(roundNumber))
    const roundSnap = await getDoc(roundRef)

    if (!roundSnap.exists()) {
      return {}
    }

    const round = roundSnap.data() as Round
    return round.drawings || {}
  } catch (error) {
    console.error('Error getting round drawings:', error)
    return {}
  }
}

/**
 * Creates a new round document for multi-player simultaneous drawing
 * This initializes the round structure with prompt assignments
 *
 * @param roomCode - The 6-character room code
 * @param roundNumber - Round number (1-based)
 * @param promptAssignments - Map of playerId -> prompt text
 * @returns Promise that resolves when round is created
 */
export async function createMultiPlayerRound(
  roomCode: string,
  roundNumber: number,
  promptAssignments: Record<string, string>
): Promise<void> {
  try {
    // Structure for multi-player round
    const round = {
      roundNumber,
      prompts: promptAssignments,
      drawings: {},
      fakeAnswers: {},
      guesses: {},
      scores: {},
      startedAt: Date.now(),
    }

    const roundRef = doc(db, 'games', roomCode, 'rounds', String(roundNumber))
    await setDoc(roundRef, round)
  } catch (error) {
    console.error('Error creating multi-player round:', error)
    throw error
  }
}

/**
 * Calculates and saves scores for an entire multi-player round
 * Scoring logic:
 * - Players who guessed correctly: +1000 pts each
 * - Drawer per correct guess: +1000 pts
 * - Fake answer author per fooled player: +500 pts
 *
 * @param roomCode - The 6-character room code
 * @param roundNumber - Current round number
 * @returns Promise that resolves to map of playerId -> total points earned this round
 */
export async function calculateAndSaveRoundScores(
  roomCode: string,
  roundNumber: number
): Promise<Record<string, number>> {
  try {
    const roundRef = doc(db, 'games', roomCode, 'rounds', String(roundNumber))
    const roundSnap = await getDoc(roundRef)

    if (!roundSnap.exists()) {
      throw new Error('Round not found')
    }

    const round = roundSnap.data() as any // Using any because of mixed type during transition
    const scores: Record<string, number> = {}

    // Initialize scores for all players
    const playerIds = Object.keys(round.prompts || {})
    playerIds.forEach((playerId) => {
      scores[playerId] = 0
    })

    // Process each drawing
    for (const drawingPlayerId of playerIds) {
      const drawingGuesses = round.guesses?.[drawingPlayerId] || {}

      let correctGuessCount = 0

      // Process each guess for this drawing
      for (const [guesserId, answerId] of Object.entries(drawingGuesses)) {
        if (answerId === 'real_prompt') {
          // Correct guess: +1000 to guesser
          scores[guesserId] = (scores[guesserId] || 0) + 1000
          correctGuessCount++
        } else {
          // Fooled by fake answer: +500 to fake answer author
          const fakeAnswerAuthor = answerId as string
          if (playerIds.includes(fakeAnswerAuthor)) {
            scores[fakeAnswerAuthor] = (scores[fakeAnswerAuthor] || 0) + 500
          }
        }
      }

      // Award drawer bonus: +1000 per correct guess
      scores[drawingPlayerId] =
        (scores[drawingPlayerId] || 0) + correctGuessCount * 1000
    }

    // Save round scores
    await updateDoc(roundRef, { scores })

    // Update each player's total score in the players collection
    const batch = writeBatch(db)
    for (const [playerId, points] of Object.entries(scores)) {
      const playerRef = doc(db, 'games', roomCode, 'players', playerId)
      batch.update(playerRef, {
        score: increment(points),
      })
    }
    await batch.commit()

    return scores
  } catch (error) {
    console.error('Error calculating and saving round scores:', error)
    throw error
  }
}

/**
 * Gets all prompts assigned for a specific round
 *
 * @param roomCode - The 6-character room code
 * @param roundNumber - Round number
 * @returns Promise that resolves to map of playerId -> prompt text
 */
export async function getRoundPrompts(
  roomCode: string,
  roundNumber: number
): Promise<Record<string, string>> {
  try {
    const roundRef = doc(db, 'games', roomCode, 'rounds', String(roundNumber))
    const roundSnap = await getDoc(roundRef)

    if (!roundSnap.exists()) {
      return {}
    }

    const round = roundSnap.data() as any
    return round.prompts || {}
  } catch (error) {
    console.error('Error getting round prompts:', error)
    return {}
  }
}

/**
 * Gets fake answers for a specific drawing
 *
 * @param roomCode - The 6-character room code
 * @param roundNumber - Round number
 * @param drawingPlayerId - Player ID whose drawing to get fake answers for
 * @returns Promise that resolves to map of submitterId -> fake answer text
 */
export async function getDrawingFakeAnswers(
  roomCode: string,
  roundNumber: number,
  drawingPlayerId: string
): Promise<Record<string, string>> {
  try {
    const roundRef = doc(db, 'games', roomCode, 'rounds', String(roundNumber))
    const roundSnap = await getDoc(roundRef)

    if (!roundSnap.exists()) {
      return {}
    }

    const round = roundSnap.data() as any
    return round.fakeAnswers?.[drawingPlayerId] || {}
  } catch (error) {
    console.error('Error getting drawing fake answers:', error)
    return {}
  }
}

/**
 * Gets guesses for a specific drawing
 *
 * @param roomCode - The 6-character room code
 * @param roundNumber - Round number
 * @param drawingPlayerId - Player ID whose drawing to get guesses for
 * @returns Promise that resolves to map of guesserId -> answerId
 */
export async function getDrawingGuesses(
  roomCode: string,
  roundNumber: number,
  drawingPlayerId: string
): Promise<Record<string, string>> {
  try {
    const roundRef = doc(db, 'games', roomCode, 'rounds', String(roundNumber))
    const roundSnap = await getDoc(roundRef)

    if (!roundSnap.exists()) {
      return {}
    }

    const round = roundSnap.data() as any
    return round.guesses?.[drawingPlayerId] || {}
  } catch (error) {
    console.error('Error getting drawing guesses:', error)
    return {}
  }
}

// ============================================================================
// Cleanup Functions
// ============================================================================

/**
 * Deletes a game and all its subcollections
 * Use this for cleanup when game is finished
 *
 * @param roomCode - The 6-character room code
 */
export async function deleteGame(roomCode: string): Promise<void> {
  const batch = writeBatch(db)

  // Delete all players
  const playersRef = collection(db, 'games', roomCode, 'players')
  const playersSnap = await getDocs(playersRef)
  playersSnap.docs.forEach((doc) => {
    batch.delete(doc.ref)
  })

  // Delete all rounds
  const roundsRef = collection(db, 'games', roomCode, 'rounds')
  const roundsSnap = await getDocs(roundsRef)
  roundsSnap.docs.forEach((doc) => {
    batch.delete(doc.ref)
  })

  // Delete game document
  const gameRef = doc(db, 'games', roomCode)
  batch.delete(gameRef)

  await batch.commit()
}
