# API Documentation

**Last Updated:** October 27, 2025

Complete API reference for Drawma's stores, services, utilities, and components.

## Table of Contents

- [Zustand Stores](#zustand-stores)
- [Firebase Services](#firebase-services)
- [Utility Functions](#utility-functions)
- [Custom Hooks](#custom-hooks)
- [Type Definitions](#type-definitions)

## Zustand Stores

Drawma uses Zustand for lightweight, performant state management. All stores are fully typed and include development tools integration.

### gameStore

Manages core game session state, phase transitions, and timer logic.

**Location:** `/src/stores/gameStore.ts`

#### State

```typescript
interface GameState {
  roomCode: string | null           // Current game room code (e.g., "AB3XY9")
  phase: GamePhase                   // Current game phase
  currentRound: number               // Current round number (1-indexed)
  currentDrawerId: string | null     // Player ID of current drawer
  currentPrompt: string | null       // Current drawing prompt
  settings: GameSettings             // Game configuration
  timer: number                      // Countdown timer (seconds)
  timerActive: boolean               // Is timer running?
  playerOrder: string[]              // Turn order (player IDs)
  usedPrompts: string[]              // Prompts used this session
  hostId: string | null              // Host player ID
  isGameActive: boolean              // Is game in progress?
  isHost: boolean                    // Is local player host?
  isTimerWarning: boolean            // Timer < 10 seconds?
}
```

#### Actions

```typescript
// Game management
createGame(hostId: string, settings: GameSettings): Promise<string>
joinGame(roomCode: string): Promise<boolean>
startGame(): Promise<void>
leaveGame(): Promise<void>

// Phase control
nextPhase(): void
setPhase(phase: GamePhase): void

// Timer control
setTimer(seconds: number): void
startTimer(): void
stopTimer(): void
decrementTimer(): void

// Game data
setRoomCode(code: string): void
setCurrentDrawer(playerId: string): void
setCurrentPrompt(prompt: string): void
updateSettings(settings: Partial<GameSettings>): void
addUsedPrompt(prompt: string): void
setPlayerOrder(order: string[]): void

// Synchronization
syncFromFirebase(gameData: GameSession): void
```

#### Usage Example

```typescript
import { useGameStore } from '@/stores/gameStore'

function MyComponent() {
  // Select state
  const roomCode = useGameStore((state) => state.roomCode)
  const phase = useGameStore((state) => state.phase)
  const timer = useGameStore((state) => state.timer)

  // Select actions
  const startGame = useGameStore((state) => state.startGame)
  const nextPhase = useGameStore((state) => state.nextPhase)

  return (
    <div>
      <p>Room: {roomCode}</p>
      <p>Phase: {phase}</p>
      <p>Time: {timer}s</p>
      <button onClick={startGame}>Start</button>
    </div>
  )
}
```

### playerStore

Manages all players, scores, and the local player's data.

**Location:** `/src/stores/playerStore.ts`

#### State

```typescript
interface PlayerState {
  localPlayer: Player | null    // Current user
  players: Player[]             // All active players
  spectators: Player[]          // Spectators
}
```

#### Actions

```typescript
// Local player
setLocalPlayer(player: Player): void
updateLocalPlayerName(name: string): void
updateLocalPlayerAvatar(avatar: string): void

// Player management
addPlayer(player: Player): void
removePlayer(playerId: string): void
setPlayers(players: Player[]): void
updatePlayer(playerId: string, updates: Partial<Player>): void

// Scoring
updatePlayerScore(playerId: string, points: number): void
setPlayerScore(playerId: string, score: number): void
resetAllScores(): void

// Connection
setPlayerConnection(playerId: string, connected: boolean): void

// Utilities
setHost(playerId: string): void
assignPlayerColor(): string
getPlayerById(playerId: string): Player | undefined
getActivePlayers(): Player[]
getLeaderboard(): Player[]

// Synchronization
syncFromFirebase(playersData: Player[]): void
```

#### Usage Example

```typescript
import { usePlayerStore } from '@/stores/playerStore'

function PlayerList() {
  const players = usePlayerStore((state) => state.players)
  const localPlayer = usePlayerStore((state) => state.localPlayer)
  const updateScore = usePlayerStore((state) => state.updatePlayerScore)

  return (
    <ul>
      {players.map(player => (
        <li key={player.id}>
          {player.name} - {player.score} points
          {player.id === localPlayer?.id && ' (You)'}
        </li>
      ))}
    </ul>
  )
}
```

### drawingStore

Manages canvas state, strokes, and drawing tools.

**Location:** `/src/stores/drawingStore.ts`

#### State

```typescript
interface DrawingState {
  strokes: Stroke[]              // All drawing strokes
  currentStroke: Point[]         // Stroke being drawn
  isDrawing: boolean             // Is user currently drawing?
  brushSize: BrushSize           // Current brush size
  canvasData: string | null      // Canvas as base64 image
}
```

#### Actions

```typescript
// Drawing
startStroke(point: Point): void
addToStroke(point: Point): void
endStroke(color: string, size: number): void
undo(): void
clear(): void

// Tools
setBrushSize(size: BrushSize): void

// Canvas
setCanvasData(data: string): void
getCanvasImage(): string | null

// Synchronization
addStroke(stroke: Stroke): void
setStrokes(strokes: Stroke[]): void
syncFromFirebase(strokes: Stroke[]): void
reset(): void
```

#### Usage Example

```typescript
import { useDrawingStore } from '@/stores/drawingStore'

function DrawingTools() {
  const brushSize = useDrawingStore((state) => state.brushSize)
  const setBrushSize = useDrawingStore((state) => state.setBrushSize)
  const undo = useDrawingStore((state) => state.undo)
  const clear = useDrawingStore((state) => state.clear)

  return (
    <div className="tools">
      <button onClick={() => setBrushSize('thin')}>Thin</button>
      <button onClick={() => setBrushSize('medium')}>Medium</button>
      <button onClick={() => setBrushSize('thick')}>Thick</button>
      <button onClick={undo}>Undo</button>
      <button onClick={clear}>Clear</button>
    </div>
  )
}
```

### submissionStore

Manages fake answers and guesses during gameplay.

**Location:** `/src/stores/submissionStore.ts`

#### State

```typescript
interface SubmissionState {
  fakeAnswers: Record<string, string>  // playerId → fake answer
  guesses: Record<string, string>      // playerId → selected answer
  localFakeAnswer: string | null       // User's submitted fake
  localGuess: string | null            // User's selected guess
  hasSubmittedFake: boolean
  hasSubmittedGuess: boolean
}
```

#### Actions

```typescript
// Submissions
submitFakeAnswer(playerId: string, answer: string): void
submitGuess(playerId: string, answerId: string): void
setLocalFakeAnswer(answer: string): void
setLocalGuess(answerId: string): void

// Data access
getFakeAnswers(): Record<string, string>
getGuesses(): Record<string, string>
getAllAnswers(realPrompt: string): Answer[]

// Synchronization
syncFromFirebase(data: { fakeAnswers, guesses }): void
reset(): void
resetForNewRound(): void
```

## Firebase Services

All Firebase operations are abstracted into service functions. Import from `/src/services/index.ts`.

### Authentication Service

**Location:** `/src/services/auth.ts`

```typescript
/**
 * Sign in anonymously with Firebase
 * @returns User object with uid
 */
export async function signInAnonymously(): Promise<User>

/**
 * Ensure user is authenticated (sign in if not)
 * @returns User object
 */
export async function ensureAuthenticated(): Promise<User>

/**
 * Get current authenticated user
 * @returns User object or null
 */
export function getCurrentUser(): User | null

/**
 * Sign out current user
 */
export async function signOut(): Promise<void>

/**
 * Listen for auth state changes
 * @param callback - Called when auth state changes
 * @returns Cleanup function
 */
export function onAuthStateChange(callback: (user: User | null) => void): () => void
```

### Firestore Service

**Location:** `/src/services/firestore.ts` (563 lines)

#### Game Management

```typescript
/**
 * Create a new game session
 * @param hostId - Host player ID
 * @param settings - Game configuration
 * @returns Generated room code
 */
export async function createGame(
  hostId: string,
  settings: GameSettings
): Promise<string>

/**
 * Join an existing game
 * @param roomCode - 6-character room code
 * @param playerData - Player information
 */
export async function joinGame(
  roomCode: string,
  playerData: Player
): Promise<void>

/**
 * Subscribe to game updates
 * @param roomCode - Room code
 * @param callback - Called on game updates
 * @returns Cleanup function
 */
export function subscribeToGame(
  roomCode: string,
  callback: (game: GameSession | null) => void
): () => void

/**
 * Update game phase
 */
export async function updateGamePhase(
  roomCode: string,
  phase: GamePhase
): Promise<void>

/**
 * Start the game (transition to playing)
 */
export async function startGame(roomCode: string): Promise<void>

/**
 * End the game
 */
export async function endGame(roomCode: string): Promise<void>
```

#### Player Management

```typescript
/**
 * Subscribe to players in a game
 */
export function subscribeToPlayers(
  roomCode: string,
  callback: (players: Player[]) => void
): () => void

/**
 * Update player data
 */
export async function updatePlayer(
  roomCode: string,
  playerId: string,
  updates: Partial<Player>
): Promise<void>

/**
 * Update player score (incremental)
 */
export async function updatePlayerScore(
  roomCode: string,
  playerId: string,
  points: number
): Promise<void>

/**
 * Set player score (absolute)
 */
export async function setPlayerScore(
  roomCode: string,
  playerId: string,
  score: number
): Promise<void>

/**
 * Update player connection status
 */
export async function updatePlayerConnection(
  roomCode: string,
  playerId: string,
  connected: boolean
): Promise<void>

/**
 * Remove player from game
 */
export async function removePlayer(
  roomCode: string,
  playerId: string
): Promise<void>
```

#### Round Management

```typescript
/**
 * Create a new round
 */
export async function createRound(
  roomCode: string,
  roundNumber: number,
  drawerId: string,
  prompt: string
): Promise<void>

/**
 * Submit fake answer for current round
 */
export async function submitFakeAnswer(
  roomCode: string,
  roundNumber: number,
  playerId: string,
  answer: string
): Promise<void>

/**
 * Submit guess for current round
 */
export async function submitGuess(
  roomCode: string,
  roundNumber: number,
  playerId: string,
  guess: string
): Promise<void>

/**
 * Save drawing data for round
 */
export async function saveRoundDrawing(
  roomCode: string,
  roundNumber: number,
  drawingData: string
): Promise<void>

/**
 * Calculate and save scores for round
 */
export async function calculateRoundScores(
  roomCode: string,
  roundNumber: number,
  realPrompt: string
): Promise<Record<string, number>>
```

### Realtime Database Service

**Location:** `/src/services/realtime.ts`

```typescript
/**
 * Save a drawing stroke to Realtime Database
 * @param roomCode - Room code
 * @param roundNumber - Current round
 * @param stroke - Stroke data
 */
export async function saveStroke(
  roomCode: string,
  roundNumber: number,
  stroke: Stroke
): Promise<void>

/**
 * Subscribe to drawing strokes
 * @param roomCode - Room code
 * @param roundNumber - Round to watch
 * @param callback - Called when strokes update
 * @returns Cleanup function
 */
export function subscribeToStrokes(
  roomCode: string,
  roundNumber: number,
  callback: (strokes: Stroke[]) => void
): () => void

/**
 * Clear all strokes for a round
 */
export async function clearStrokes(
  roomCode: string,
  roundNumber: number
): Promise<void>

/**
 * Get all strokes for a round (one-time read)
 */
export async function getStrokes(
  roomCode: string,
  roundNumber: number
): Promise<Stroke[]>
```

### Prompts Service

**Location:** `/src/services/prompts.ts`

```typescript
/**
 * Get a random prompt from Firestore
 * @param usedPrompts - Array of prompts already used
 * @param difficulty - Optional difficulty filter
 * @returns Random prompt
 */
export async function getRandomPrompt(
  usedPrompts: string[] = [],
  difficulty?: 'easy' | 'medium' | 'hard'
): Promise<Prompt>

/**
 * Get multiple random prompts (batch)
 * @param count - Number of prompts to fetch
 * @param usedPrompts - Prompts to exclude
 * @param difficulty - Optional filter
 * @returns Array of prompts
 */
export async function getRandomPrompts(
  count: number,
  usedPrompts: string[] = [],
  difficulty?: 'easy' | 'medium' | 'hard'
): Promise<Prompt[]>

/**
 * Seed prompts database from JSON file
 * (Used by npm run seed script)
 */
export async function seedPrompts(): Promise<void>
```

### Presence Service

**Location:** `/src/services/presence.ts`

```typescript
/**
 * Set up Firebase presence tracking for a player
 * Automatically marks player as offline when disconnected
 * @param roomCode - Room code
 * @param player - Player object
 * @returns Cleanup function
 */
export function setupPresence(
  roomCode: string,
  player: Player
): () => void

/**
 * Manually update player presence
 */
export async function updatePresence(
  roomCode: string,
  playerId: string,
  connected: boolean
): Promise<void>
```

### Reconnection Service

**Location:** `/src/services/reconnection.ts`

```typescript
/**
 * Save session to localStorage
 */
export function saveSessionToLocal(
  roomCode: string,
  playerId: string
): void

/**
 * Check for existing session and attempt reconnection
 * @returns Reconnection result
 */
export async function checkForExistingSession(): Promise<{
  success: boolean
  roomCode?: string
  playerId?: string
  reason?: string
}>

/**
 * Clear saved session
 */
export function clearSession(): void

/**
 * Get saved session data
 */
export function getSavedSession(): {
  roomCode: string | null
  playerId: string | null
}
```

## Utility Functions

### General Utilities

**Location:** `/src/lib/utils.ts`

```typescript
/**
 * Generate a random 6-character room code
 * Excludes ambiguous characters (0, O, I, 1, etc.)
 * @returns Room code (e.g., "AB3XY9")
 */
export function generateRoomCode(): string

/**
 * Get a random color from predefined palette
 * @param usedColors - Colors already assigned
 * @returns Hex color code
 */
export function getRandomColor(usedColors: string[] = []): string

/**
 * Format seconds as MM:SS
 * @param seconds - Time in seconds
 * @returns Formatted string (e.g., "01:30")
 */
export function formatTime(seconds: number): string

/**
 * Shuffle an array (Fisher-Yates)
 * @param array - Array to shuffle
 * @returns New shuffled array
 */
export function shuffleArray<T>(array: T[]): T[]

/**
 * Combine Tailwind classes with proper precedence
 * (From shadcn/ui)
 */
export function cn(...inputs: ClassValue[]): string
```

### Game Logic

**Location:** `/src/lib/gameLogic.ts`

```typescript
/**
 * Calculate scores for a round
 * @param fakeAnswers - Player fake answers
 * @param guesses - Player guesses
 * @param realPrompt - The actual prompt
 * @param drawerId - Drawer's player ID
 * @returns Score breakdown by player ID
 */
export function calculateScores(
  fakeAnswers: Record<string, string>,
  guesses: Record<string, string>,
  realPrompt: string,
  drawerId: string
): Record<string, number>

/**
 * Generate random turn order
 * @param playerIds - Array of player IDs
 * @returns Shuffled array
 */
export function generateTurnOrder(playerIds: string[]): string[]

/**
 * Determine next game phase
 * @param currentPhase - Current phase
 * @param currentRound - Current round
 * @param totalRounds - Total rounds in game
 * @returns Next phase
 */
export function getNextPhase(
  currentPhase: GamePhase,
  currentRound: number,
  totalRounds: number
): GamePhase

/**
 * Validate room code format
 * @param code - Room code to validate
 * @returns True if valid
 */
export function isValidRoomCode(code: string): boolean

/**
 * Get time limit for current phase
 * @param phase - Game phase
 * @param settings - Game settings
 * @returns Time in seconds
 */
export function getPhaseTimeLimit(
  phase: GamePhase,
  settings: GameSettings
): number
```

### Prompts Utilities

**Location:** `/src/lib/prompts.ts`

```typescript
/**
 * Select a random prompt from local data
 * @param usedPrompts - Prompts to exclude
 * @param difficulty - Optional filter
 * @returns Prompt object
 */
export function selectRandomPrompt(
  usedPrompts: string[] = [],
  difficulty?: 'easy' | 'medium' | 'hard'
): Prompt

/**
 * Get prompts by difficulty
 */
export function getPromptsByDifficulty(
  difficulty: 'easy' | 'medium' | 'hard'
): Prompt[]

/**
 * Count available prompts
 */
export function getAvailablePromptCount(
  usedPrompts: string[] = []
): number
```

### Sound System

**Location:** `/src/lib/sounds.ts`

```typescript
/**
 * Play a sound effect
 * @param soundName - Name of sound to play
 */
export function playSoundEffect(
  soundName: 'timerWarning' | 'submit' | 'correctAnswer' |
             'reveal' | 'pointsAwarded' | 'transition' | 'winner'
): void

/**
 * Toggle mute on/off
 * Persists to localStorage
 */
export function toggleMute(): void

/**
 * Set volume (0-1)
 * @param volume - Volume level
 */
export function setVolume(volume: number): void

/**
 * Get current mute state
 */
export function isMuted(): boolean

/**
 * Initialize audio system
 * Call this on user interaction to enable sounds
 */
export function initAudio(): void
```

### Animations

**Location:** `/src/lib/animations.ts`

```typescript
// Spring configurations
export const springs = {
  bouncy: { type: 'spring', stiffness: 300, damping: 20 },
  smooth: { type: 'spring', stiffness: 100, damping: 20 },
  snappy: { type: 'spring', stiffness: 400, damping: 30 },
  gentle: { type: 'spring', stiffness: 50, damping: 15 }
}

// Animation variants
export const slideUp: Variants
export const slideDown: Variants
export const fadeIn: Variants
export const fadeOut: Variants
export const scaleIn: Variants
export const scaleOut: Variants
export const slideInLeft: Variants
export const slideInRight: Variants

// Stagger animations
export const staggerChildren: Variants
export const staggerList: Variants

// Interactive
export const buttonPress: Variants
export const cardHover: Variants

// Usage example
import { motion } from 'framer-motion'
import { slideUp, springs } from '@/lib/animations'

<motion.div
  initial="hidden"
  animate="visible"
  variants={slideUp}
  transition={springs.bouncy}
>
  Content
</motion.div>
```

## Custom Hooks

### useConnectionNotifications

**Location:** `/src/hooks/useConnectionNotifications.ts`

Monitors player connection status and shows notifications.

```typescript
/**
 * Hook to display notifications for player connections/disconnections
 * @param roomCode - Current room code (null if not in game)
 */
export function useConnectionNotifications(
  roomCode: string | null
): void

// Usage
import { useConnectionNotifications } from '@/hooks/useConnectionNotifications'

function MyComponent() {
  const roomCode = useGameStore((state) => state.roomCode)
  useConnectionNotifications(roomCode)

  return <div>...</div>
}
```

## Type Definitions

**Location:** `/src/types/index.ts`

### Core Types

```typescript
/**
 * Game phases
 */
export type GamePhase =
  | 'lobby'       // Waiting room before game starts
  | 'drawing'     // Player is drawing
  | 'submitting'  // Players submit fake answers
  | 'guessing'    // Players guess real answer
  | 'recap'       // Round results
  | 'final'       // Final scoreboard

/**
 * Brush sizes for drawing
 */
export type BrushSize = 'thin' | 'medium' | 'thick'

/**
 * Game settings
 */
export interface GameSettings {
  rounds: number        // Total rounds (3, 5, 7, 10)
  drawTime: number      // Drawing time in seconds
  guessTime: number     // Guessing time in seconds
}

/**
 * Player object
 */
export interface Player {
  id: string              // Unique player ID (Firebase auth)
  name: string            // Display name
  color: string           // Assigned color (hex)
  avatar: string          // Base64 avatar image
  score: number           // Current total score
  isSpectator: boolean    // Spectator mode?
  connected: boolean      // Currently connected?
  isHost: boolean         // Is game host?
}

/**
 * Game session
 */
export interface GameSession {
  roomCode: string
  hostId: string
  status: 'lobby' | 'playing' | 'finished'
  settings: GameSettings
  currentRound: number
  currentDrawerId: string
  currentPrompt: string
  usedPrompts: string[]
  playerOrder: string[]
  createdAt: number
}

/**
 * Drawing stroke
 */
export interface Stroke {
  points: Point[]      // Array of {x, y} coordinates
  color: string        // Hex color
  size: number         // Brush size in pixels
}

/**
 * Point on canvas
 */
export interface Point {
  x: number
  y: number
}

/**
 * Drawing prompt
 */
export interface Prompt {
  text: string
  category: 'easy' | 'medium' | 'hard'
}

/**
 * Answer option (real or fake)
 */
export interface Answer {
  id: string           // Unique ID
  text: string         // Answer text
  isReal: boolean      // Is this the real prompt?
  authorId?: string    // Who submitted (if fake)
}

/**
 * Round data
 */
export interface Round {
  roundNumber: number
  drawerId: string
  prompt: string
  drawing: string                      // Base64 image
  fakeAnswers: Record<string, string>  // playerId → answer
  guesses: Record<string, string>      // playerId → answerId
  scores: Record<string, number>       // playerId → points
}
```

## Best Practices

### Store Usage

**Do:**
```typescript
// Select only what you need
const roomCode = useGameStore((state) => state.roomCode)

// Use selectors for derived state
const activePlayers = usePlayerStore((state) =>
  state.players.filter(p => !p.isSpectator)
)
```

**Don't:**
```typescript
// Avoid - causes re-render on ANY state change
const { roomCode, phase, timer } = useGameStore()

// Avoid - creates new reference every render
const store = useGameStore()
```

### Service Calls

**Do:**
```typescript
// Handle errors
try {
  await createGame(userId, settings)
} catch (error) {
  console.error('Failed to create game:', error)
  // Show error to user
}

// Clean up listeners
useEffect(() => {
  const unsubscribe = subscribeToGame(roomCode, handleUpdate)
  return () => unsubscribe()
}, [roomCode])
```

### Type Safety

```typescript
// Use types for props
interface MyComponentProps {
  player: Player
  onSelect: (id: string) => void
}

export function MyComponent({ player, onSelect }: MyComponentProps) {
  // TypeScript will catch errors
}
```

## Further Reading

- [ARCHITECTURE.md](/docs/ARCHITECTURE.md) - System design
- [DEVELOPMENT.md](/docs/DEVELOPMENT.md) - Development setup
- [TESTING.md](/docs/TESTING.md) - Testing guide

---

**Questions?** Open an issue or check the source code - it's well-commented!
