// Game phase types
export type GamePhase = 'lobby' | 'drawing' | 'submitting' | 'guessing' | 'recap' | 'final'

// Player type
export interface Player {
  id: string
  name: string
  color: string
  avatar: string // base64 image data
  score: number
  isSpectator: boolean
  connected: boolean
  isHost: boolean
}

// Game settings
export interface GameSettings {
  rounds: number // 3, 5, 7, or 10
  drawTime: number // in seconds: 60, 90, 120, or 180
  guessTime: number // in seconds: 30, 45, 60, or 90
}

// Game session
export interface GameSession {
  roomCode: string
  hostId: string
  status: 'lobby' | 'playing' | 'finished'
  settings: GameSettings
  currentRound: number
  /**
   * Current game phase - explicitly tracks which phase the game is in
   */
  currentPhase: GamePhase
  /**
   * All prompts that have been used across all rounds to prevent repeats
   */
  usedPrompts: string[]
  createdAt: number

  // DEPRECATED FIELDS - Will be removed in future migration
  /** @deprecated Use currentPhase instead - no single drawer in simultaneous mode */
  currentDrawerId?: string
  /** @deprecated Prompts are now assigned per-player per-round */
  currentPrompt?: string
  /** @deprecated No turn order in simultaneous drawing mode */
  playerOrder?: string[]
}

// Round data (multi-player simultaneous drawing model)
export interface Round {
  roundNumber: number

  /**
   * Prompt assignments for this round
   * Maps playerId to their assigned prompt text
   * Example: { "player1": "Draw a confused octopus", "player2": "Draw a dancing robot" }
   */
  prompts: Record<string, string>

  /**
   * Completed drawings for this round
   * Maps playerId to their base64 image data
   * Example: { "player1": "data:image/png;base64,...", "player2": "data:image/png;base64,..." }
   */
  drawings: Record<string, string>

  /**
   * Fake answers submitted for each drawing
   * First key: playerId whose drawing this is
   * Second key: playerId who submitted the fake answer
   * Value: The fake answer text
   * Example: { "player1": { "player2": "A tangled garden hose", "player3": "Spaghetti monster" } }
   */
  fakeAnswers: Record<string, Record<string, string>>

  /**
   * Guesses submitted for each drawing
   * First key: playerId whose drawing this is (drawing ID)
   * Second key: playerId who submitted the guess
   * Value: The answer ID they guessed (either "real_prompt" or a fake answer identifier)
   * Example: { "player1": { "player2": "real_prompt", "player3": "fake_player2" } }
   */
  guesses: Record<string, Record<string, string>>

  /**
   * Points earned by each player in this round
   * Accumulated from drawer bonuses, correct guesses, and deception bonuses
   * Example: { "player1": 2500, "player2": 3000, "player3": 1500 }
   */
  scores: Record<string, number>

  /**
   * Timestamp when round started
   */
  startedAt: number

  /**
   * Timestamp when round completed (optional, set after recap phase)
   */
  completedAt?: number

  // DEPRECATED FIELDS - Will be removed in future migration
  /** @deprecated Use prompts Record instead - no single drawer */
  drawerId?: string
  /** @deprecated Use prompts Record instead - multiple prompts per round */
  prompt?: string
  /** @deprecated Use drawings Record instead - multiple drawings per round */
  drawing?: string
}

// Prompt
export interface Prompt {
  id: string
  text: string
  category?: 'easy' | 'medium' | 'hard'
}

// Drawing stroke
export interface Stroke {
  points: { x: number; y: number }[]
  color: string
  size: number
}

// Drawing data for real-time sync (per-player)
export interface DrawingData {
  roomCode: string
  roundNumber: number
  /**
   * Which player's drawing this is
   * Each player has their own drawing path in simultaneous mode
   */
  playerId: string
  /**
   * The stroke data for this player's drawing
   */
  strokes: Stroke[]
}

// Answer for guessing phase
export interface Answer {
  id: string
  text: string
  isCorrect: boolean
  submittedBy?: string // Player ID if it's a fake answer, undefined if it's the real prompt
}

// Score breakdown for recap
export interface ScoreBreakdown {
  playerId: string
  playerName: string
  correctGuesses: number // 1000 pts each
  drawerBonus: number // 1000 pts per correct guess (if drawer)
  deceptionBonus: number // 500 pts per fooled player
  totalEarned: number
}

// Emoji reaction
export interface Reaction {
  playerId: string
  emoji: string
  timestamp: number
}

// Fake answer submission data
export interface FakeAnswerSubmission {
  /**
   * ID of the player submitting the fake answer
   */
  playerId: string
  /**
   * ID of the drawing this fake answer is for (the drawer's playerId)
   */
  drawingId: string
  /**
   * The fake answer text submitted
   */
  fakeAnswer: string
  /**
   * Timestamp of submission
   */
  timestamp: number
}

// Guess submission data
export interface GuessSubmission {
  /**
   * ID of the player submitting the guess
   */
  playerId: string
  /**
   * ID of the drawing being guessed (the drawer's playerId)
   */
  drawingId: string
  /**
   * The answer ID that was guessed (either "real_prompt" or fake answer identifier)
   */
  guessedAnswer: string
  /**
   * Timestamp of submission
   */
  timestamp: number
}

// Drawing metadata with prompt and image data
export interface DrawingMetadata {
  /**
   * ID of the player who created this drawing
   */
  playerId: string
  /**
   * The prompt that was assigned to this player
   */
  prompt: string
  /**
   * Base64 encoded image data of the completed drawing
   */
  imageData: string
  /**
   * Timestamp when drawing was completed/submitted
   */
  timestamp: number
}
