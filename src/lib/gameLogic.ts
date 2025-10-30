/**
 * Game Logic Module
 * Pure functions for game state transitions, validation, and calculations
 * All functions are deterministic and side-effect free
 */

import type { GamePhase, GameSettings, Player, ScoreBreakdown } from '../types'

/**
 * Phase transition rules
 * Defines valid phase progressions
 */
const PHASE_TRANSITIONS: Record<GamePhase, GamePhase> = {
  lobby: 'drawing',
  drawing: 'submitting',
  submitting: 'guessing',
  guessing: 'recap',
  recap: 'drawing', // Will advance round or go to final
  final: 'final', // Terminal state
}

/**
 * Get the next phase in the game flow
 * @param currentPhase - Current game phase
 * @param currentRound - Current round number
 * @param totalRounds - Total rounds in the game
 * @returns Next phase
 */
export function getNextPhase(
  currentPhase: GamePhase,
  currentRound: number,
  totalRounds: number
): GamePhase {
  // Check if game should end
  if (currentPhase === 'recap' && currentRound >= totalRounds) {
    return 'final'
  }

  // Return next phase from transition map
  return PHASE_TRANSITIONS[currentPhase]
}

/**
 * Get the timer duration for a phase
 * @param phase - Game phase
 * @param settings - Game settings
 * @returns Timer duration in seconds
 */
export function getPhaseTimer(phase: GamePhase, settings: GameSettings): number {
  switch (phase) {
    case 'drawing':
      return settings.drawTime
    case 'submitting':
      return 30 // Fixed 30 seconds
    case 'guessing':
      return settings.guessTime
    case 'recap':
      return 15 // Fixed 15 seconds
    case 'lobby':
    case 'final':
    default:
      return 0
  }
}

/**
 * Validate game settings
 * @param settings - Game settings to validate
 * @returns Validation result with error message
 */
export function validateGameSettings(settings: GameSettings): {
  valid: boolean
  error?: string
} {
  const validRounds = [3, 5, 7, 10]
  const validDrawTimes = [60, 90, 120, 180]
  const validGuessTimes = [30, 45, 60, 90]

  if (!validRounds.includes(settings.rounds)) {
    return { valid: false, error: 'Rounds must be 3, 5, 7, or 10' }
  }

  if (!validDrawTimes.includes(settings.drawTime)) {
    return { valid: false, error: 'Draw time must be 60, 90, 120, or 180 seconds' }
  }

  if (!validGuessTimes.includes(settings.guessTime)) {
    return { valid: false, error: 'Guess time must be 30, 45, 60, or 90 seconds' }
  }

  return { valid: true }
}

/**
 * Check if game can start
 * @param players - Array of players
 * @param minPlayers - Minimum required players (default 2)
 * @returns Can start result with error message
 */
export function canStartGame(players: Player[], minPlayers = 2): {
  canStart: boolean
  error?: string
} {
  const connectedPlayers = players.filter((p) => p.connected && !p.isSpectator)

  if (connectedPlayers.length < minPlayers) {
    return {
      canStart: false,
      error: `Need at least ${minPlayers} players to start`,
    }
  }

  return { canStart: true }
}

/**
 * Generate randomized turn order
 * @param players - Array of players
 * @returns Array of player IDs in random order
 */
export function generateTurnOrder(players: Player[]): string[] {
  // Only include connected non-spectator players
  const eligiblePlayers = players.filter((p) => p.connected && !p.isSpectator)

  // Shuffle using Fisher-Yates
  const shuffled = [...eligiblePlayers]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }

  return shuffled.map((p) => p.id)
}

/**
 * Get next drawer ID from turn order
 * @param currentDrawerId - Current drawer's ID
 * @param playerOrder - Array of player IDs in turn order
 * @param connectedPlayerIds - Set of currently connected player IDs
 * @returns Next drawer ID or null if no eligible drawer
 */
export function getNextDrawer(
  currentDrawerId: string | null,
  playerOrder: string[],
  connectedPlayerIds: Set<string>
): string | null {
  if (playerOrder.length === 0) return null

  // Find current drawer index
  const currentIndex = currentDrawerId
    ? playerOrder.indexOf(currentDrawerId)
    : -1

  // Start from next position
  let nextIndex = (currentIndex + 1) % playerOrder.length

  // Find next connected player
  let attempts = 0
  while (attempts < playerOrder.length) {
    const candidateId = playerOrder[nextIndex]

    if (connectedPlayerIds.has(candidateId)) {
      return candidateId
    }

    nextIndex = (nextIndex + 1) % playerOrder.length
    attempts++
  }

  // No connected players found
  return null
}

/**
 * Calculate if game should end
 * @param currentRound - Current round number
 * @param totalRounds - Total rounds configured
 * @param playerOrder - Turn order
 * @returns True if game should end
 */
export function shouldEndGame(
  currentRound: number,
  totalRounds: number,
  playerOrder: string[]
): boolean {
  // End if we've completed all rounds
  if (currentRound >= totalRounds) return true

  // End if no players left
  if (playerOrder.length === 0) return true

  return false
}

/**
 * Calculate scores for a round
 * Implements the exact scoring rules:
 * - Correct guess: +1000 pts
 * - Drawer bonus: +1000 pts per correct guess
 * - Deception bonus: +500 pts per fooled player
 *
 * @param drawerId - The drawer's player ID
 * @param realAnswerId - The ID of the correct answer
 * @param answers - Map of answerId to submitter playerId (for fake answers)
 * @param guesses - Map of playerId to answerId
 * @returns Score breakdown for all players
 */
export function calculateRoundScores(
  drawerId: string,
  realAnswerId: string,
  answers: Map<string, string | null>, // answerId -> submitter playerId (null for real)
  guesses: Map<string, string> // playerId -> answerId
): Map<string, ScoreBreakdown> {
  const scores = new Map<string, ScoreBreakdown>()

  // Initialize score breakdown
  const initScore = (playerId: string): ScoreBreakdown => ({
    playerId,
    playerName: '', // Will be filled by UI
    correctGuesses: 0,
    drawerBonus: 0,
    deceptionBonus: 0,
    totalEarned: 0,
  })

  let correctGuessCount = 0

  // Track votes per fake answer
  const fakeAnswerVotes = new Map<string, Set<string>>() // answerId -> Set of playerIds

  // Process guesses
  guesses.forEach((answerId, playerId) => {
    // Skip drawer (they don't guess)
    if (playerId === drawerId) return

    if (!scores.has(playerId)) {
      scores.set(playerId, initScore(playerId))
    }

    const playerScore = scores.get(playerId)!

    if (answerId === realAnswerId) {
      // Correct guess: +1000 pts
      playerScore.correctGuesses = 1000
      correctGuessCount++
    } else {
      // Incorrect guess: track for deception bonus
      if (!fakeAnswerVotes.has(answerId)) {
        fakeAnswerVotes.set(answerId, new Set())
      }
      fakeAnswerVotes.get(answerId)!.add(playerId)
    }
  })

  // Calculate drawer bonus
  if (!scores.has(drawerId)) {
    scores.set(drawerId, initScore(drawerId))
  }

  const drawerScore = scores.get(drawerId)!
  drawerScore.drawerBonus = correctGuessCount * 1000

  // Calculate deception bonuses
  answers.forEach((submitterId, answerId) => {
    // Skip real answer
    if (submitterId === null) return

    const votes = fakeAnswerVotes.get(answerId)

    if (votes && votes.size > 0) {
      if (!scores.has(submitterId)) {
        scores.set(submitterId, initScore(submitterId))
      }

      const authorScore = scores.get(submitterId)!
      authorScore.deceptionBonus = votes.size * 500
    }
  })

  // Calculate totals
  scores.forEach((score) => {
    score.totalEarned = score.correctGuesses + score.drawerBonus + score.deceptionBonus
  })

  return scores
}

/**
 * Apply score breakdown to player objects
 * @param players - Array of players
 * @param breakdown - Score breakdown from calculateRoundScores
 * @returns Updated players array with new scores
 */
export function applyScoresToPlayers(
  players: Player[],
  breakdown: Map<string, ScoreBreakdown>
): Player[] {
  return players.map((player) => {
    const scoreData = breakdown.get(player.id)

    if (scoreData) {
      return {
        ...player,
        score: player.score + scoreData.totalEarned,
      }
    }

    return player
  })
}

/**
 * Sort players by score (descending)
 * @param players - Array of players
 * @returns Sorted array
 */
export function sortPlayersByScore(players: Player[]): Player[] {
  return [...players].sort((a, b) => b.score - a.score)
}

/**
 * Get game winner(s)
 * @param players - Array of players
 * @returns Array of winning players (can be multiple in case of tie)
 */
export function getWinners(players: Player[]): Player[] {
  if (players.length === 0) return []

  const sorted = sortPlayersByScore(players)
  const highScore = sorted[0].score

  return sorted.filter((p) => p.score === highScore)
}

/**
 * Validate room code format
 * @param code - Room code to validate
 * @returns True if valid format (3 letters + 3 numbers)
 */
export function isValidRoomCode(code: string): boolean {
  const pattern = /^[A-Z]{3}[0-9]{3}$/
  return pattern.test(code)
}

/**
 * Generate a random room code
 * @returns 6-character room code (format: XXX999)
 */
export function generateRoomCode(): string {
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
  const numbers = '0123456789'

  let code = ''

  // 3 letters
  for (let i = 0; i < 3; i++) {
    code += letters.charAt(Math.floor(Math.random() * letters.length))
  }

  // 3 numbers
  for (let i = 0; i < 3; i++) {
    code += numbers.charAt(Math.floor(Math.random() * numbers.length))
  }

  return code
}

/**
 * Check if player can submit fake answer
 * @param playerId - Player ID
 * @param drawerId - Current drawer ID
 * @param phase - Current game phase
 * @returns True if can submit
 */
export function canSubmitFakeAnswer(
  playerId: string,
  drawerId: string,
  phase: GamePhase
): boolean {
  // Can only submit during submitting phase
  if (phase !== 'submitting') return false

  // Drawer cannot submit fake answer
  if (playerId === drawerId) return false

  return true
}

/**
 * Check if player can submit guess
 * @param playerId - Player ID
 * @param drawerId - Current drawer ID
 * @param phase - Current game phase
 * @returns True if can submit
 */
export function canSubmitGuess(
  playerId: string,
  drawerId: string,
  phase: GamePhase
): boolean {
  // Can only guess during guessing phase
  if (phase !== 'guessing') return false

  // Drawer cannot guess
  if (playerId === drawerId) return false

  return true
}

/**
 * Check if all required submissions are complete
 * @param expectedPlayerCount - Number of players expected to submit
 * @param submissionCount - Number of submissions received
 * @returns True if all submitted
 */
export function areAllSubmissionsComplete(
  expectedPlayerCount: number,
  submissionCount: number
): boolean {
  return submissionCount >= expectedPlayerCount
}

/**
 * Calculate progress percentage for submissions
 * @param expectedCount - Expected submissions
 * @param currentCount - Current submissions
 * @returns Progress percentage (0-100)
 */
export function getSubmissionProgress(
  expectedCount: number,
  currentCount: number
): number {
  if (expectedCount === 0) return 100

  return Math.min(100, Math.round((currentCount / expectedCount) * 100))
}
