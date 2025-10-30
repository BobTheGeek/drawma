# Firebase Services Documentation

This directory contains all Firebase service modules for Drawma. Each service is fully typed, documented, and follows Firebase v11 modular SDK best practices.

## Quick Start

```typescript
// Import all services from the index
import {
  signInAnonymously,
  createGame,
  joinGame,
  saveStroke,
  subscribeToDrawing,
  getRandomPrompt,
} from './services'

// Or import specific services
import { signInAnonymously } from './services/auth'
import { createGame } from './services/firestore'
```

## Service Modules

### 🔐 Auth Service (`auth.ts`)

Handles anonymous authentication using Firebase Auth.

**Key Functions:**
- `signInAnonymously()` - Create anonymous user session
- `getCurrentUser()` - Get current authenticated user
- `onAuthStateChanged(callback)` - Listen for auth state changes
- `ensureAuthenticated()` - Get or create authenticated user
- `getUserId()` - Get current user ID
- `isAuthenticated()` - Check if user is authenticated

**Example:**
```typescript
import { signInAnonymously, getCurrentUser } from './services/auth'

// Sign in user
const user = await signInAnonymously()
console.log('User ID:', user.uid)

// Check current user
const current = getCurrentUser()
if (current) {
  console.log('Already signed in:', current.uid)
}
```

---

### 🎮 Firestore Service (`firestore.ts`)

Manages game state, players, and rounds using Firestore.

#### Game Management

**`createGame(hostId: string, settings: GameSettings): Promise<string>`**
- Creates a new game session with unique 6-character room code
- Returns the room code
- Throws if room code generation fails

**Example:**
```typescript
const roomCode = await createGame('user123', {
  rounds: 5,
  drawTime: 90,
  guessTime: 45
})
console.log('Join at:', roomCode) // "AB3XY9"
```

**`joinGame(roomCode: string, player: Player): Promise<void>`**
- Adds a player to an existing game
- Validates game exists, isn't full (30 max), and is in lobby
- Throws descriptive errors

**Example:**
```typescript
await joinGame('AB3XY9', {
  id: 'user456',
  name: 'Alice',
  color: '#FF5733',
  avatar: 'base64_encoded_image',
  score: 0,
  isSpectator: false,
  connected: true,
  isHost: false
})
```

**`leaveGame(roomCode: string, playerId: string): Promise<void>`**
- Removes player from game
- Reassigns host if current host leaves
- Deletes game if last player leaves

**`deleteGame(roomCode: string): Promise<void>`**
- Deletes game and all subcollections (players, rounds)
- Use for cleanup when game is finished

#### Round Management

**`startRound(roomCode, roundNumber, drawerId, prompt): Promise<void>`**
- Initializes a new round
- Updates game session with current round info
- Creates round document

**`submitFakeAnswer(roomCode, roundNumber, playerId, answer): Promise<void>`**
- Saves a player's fake answer for guessing phase

**`submitGuess(roomCode, roundNumber, playerId, answerId): Promise<void>`**
- Records a player's guess
- `answerId` can be a player ID (fake) or 'real' for correct answer

**`saveRoundScores(roomCode, roundNumber, scores): Promise<void>`**
- Batch updates player scores for a round
- Increments each player's total score

#### Real-time Subscriptions

**`subscribeToGame(roomCode, callback): Unsubscribe`**
- Listens for game session changes
- Callback receives `GameSession | null`

**Example:**
```typescript
const unsubscribe = subscribeToGame('AB3XY9', (game) => {
  if (game) {
    console.log('Current round:', game.currentRound)
    console.log('Player count:', game.playerOrder.length)
  }
})

// Later: unsubscribe()
```

**`subscribeToPlayers(roomCode, callback): Unsubscribe`**
- Listens for player list changes
- Callback receives `Player[]`

**`subscribeToRound(roomCode, roundNumber, callback): Unsubscribe`**
- Listens for round data changes
- Callback receives `Round | null`

#### Data Fetching

**`getGame(roomCode): Promise<GameSession | null>`**
- One-time fetch of game session

**`getPlayers(roomCode): Promise<Player[]>`**
- Fetches all players in game

**`getPlayer(roomCode, playerId): Promise<Player | null>`**
- Fetches specific player

**`getRound(roomCode, roundNumber): Promise<Round | null>`**
- Fetches specific round data

---

### 🎨 Realtime Database Service (`realtime.ts`)

Handles live drawing stroke synchronization using Firebase Realtime Database for minimal latency.

**`saveStroke(roomCode, roundNumber, stroke): Promise<void>`**
- Appends a drawing stroke to Realtime DB
- Triggers real-time updates for all subscribers

**Example:**
```typescript
await saveStroke('AB3XY9', 1, {
  points: [
    { x: 10, y: 20 },
    { x: 15, y: 25 },
    { x: 20, y: 30 }
  ],
  color: '#000000',
  size: 5
})
```

**`clearDrawing(roomCode, roundNumber): Promise<void>`**
- Clears all strokes for a specific round

**`clearRoomDrawings(roomCode): Promise<void>`**
- Clears all drawings for all rounds in a room

**`subscribeToDrawing(roomCode, roundNumber, callback): () => void`**
- Real-time subscription to drawing strokes
- Callback receives `Stroke[]`
- Returns unsubscribe function

**Example:**
```typescript
const unsubscribe = subscribeToDrawing('AB3XY9', 1, (strokes) => {
  console.log(`${strokes.length} strokes received`)
  // Render strokes on canvas
  strokes.forEach(stroke => drawStroke(stroke))
})

// Cleanup
unsubscribe()
```

**`getDrawing(roomCode, roundNumber): Promise<Stroke[]>`**
- One-time fetch of all strokes

**`setDrawing(roomCode, roundNumber, strokes): Promise<void>`**
- Replaces entire drawing (useful for replay/undo)

---

### 📝 Prompts Service (`prompts.ts`)

Fetches and manages drawing prompts from Firestore.

**`getRandomPrompt(usedPrompts, category?): Promise<Prompt>`**
- Gets a random prompt that hasn't been used
- Optional category filter: 'easy', 'medium', 'hard'
- Throws if no unused prompts available

**Example:**
```typescript
const prompt = await getRandomPrompt(['cat', 'dog'], 'easy')
console.log('Draw:', prompt.text) // e.g., "House"
```

**`getPrompt(promptId): Promise<Prompt | null>`**
- Fetches a specific prompt by ID

**`getRandomPrompts(count, usedPrompts, category?): Promise<Prompt[]>`**
- Batch fetch multiple random prompts
- Useful for pre-loading

**`getAllPrompts(category?): Promise<Prompt[]>`**
- Fetches all prompts (admin/debug use)

**`getPromptCount(category?): Promise<number>`**
- Returns count of available prompts

---

## Error Handling

All service functions include proper error handling:

```typescript
try {
  await joinGame('INVALID', player)
} catch (error) {
  if (error instanceof Error) {
    console.error(error.message)
    // "Game not found"
    // "Game has already started"
    // "Game is full (max 30 players)"
  }
}
```

## TypeScript Support

All functions are fully typed using interfaces from `src/types/index.ts`:

```typescript
import type {
  GameSession,
  GameSettings,
  Player,
  Round,
  Stroke,
  Prompt,
  GamePhase,
} from '../types'
```

## Usage in Zustand Stores

### Example Game Store

```typescript
import { create } from 'zustand'
import {
  createGame,
  joinGame,
  subscribeToGame,
  subscribeToPlayers,
  ensureAuthenticated,
} from './services'
import type { GameSession, Player, GameSettings } from './types'

interface GameStore {
  game: GameSession | null
  players: Player[]
  roomCode: string | null

  createNewGame: (settings: GameSettings) => Promise<void>
  joinExistingGame: (roomCode: string, playerData: Omit<Player, 'id'>) => Promise<void>
  cleanup: () => void
}

const useGameStore = create<GameStore>((set, get) => {
  let unsubscribeGame: (() => void) | null = null
  let unsubscribePlayers: (() => void) | null = null

  return {
    game: null,
    players: [],
    roomCode: null,

    createNewGame: async (settings) => {
      const user = await ensureAuthenticated()
      const roomCode = await createGame(user.uid, settings)

      // Subscribe to game updates
      unsubscribeGame = subscribeToGame(roomCode, (game) => {
        set({ game })
      })

      // Subscribe to player updates
      unsubscribePlayers = subscribeToPlayers(roomCode, (players) => {
        set({ players })
      })

      set({ roomCode })
    },

    joinExistingGame: async (roomCode, playerData) => {
      const user = await ensureAuthenticated()

      const player: Player = {
        ...playerData,
        id: user.uid,
      }

      await joinGame(roomCode, player)

      // Subscribe to updates
      unsubscribeGame = subscribeToGame(roomCode, (game) => {
        set({ game })
      })

      unsubscribePlayers = subscribeToPlayers(roomCode, (players) => {
        set({ players })
      })

      set({ roomCode })
    },

    cleanup: () => {
      unsubscribeGame?.()
      unsubscribePlayers?.()
      set({ game: null, players: [], roomCode: null })
    },
  }
})

export default useGameStore
```

### Example Drawing Store

```typescript
import { create } from 'zustand'
import { saveStroke, subscribeToDrawing, clearDrawing } from './services'
import type { Stroke } from './types'

interface DrawingStore {
  strokes: Stroke[]

  addStroke: (roomCode: string, roundNumber: number, stroke: Stroke) => Promise<void>
  clearCanvas: (roomCode: string, roundNumber: number) => Promise<void>
  subscribeToStrokes: (roomCode: string, roundNumber: number) => void
  unsubscribe: () => void
}

const useDrawingStore = create<DrawingStore>((set) => {
  let unsubscribe: (() => void) | null = null

  return {
    strokes: [],

    addStroke: async (roomCode, roundNumber, stroke) => {
      await saveStroke(roomCode, roundNumber, stroke)
      // No need to update local state - subscription will handle it
    },

    clearCanvas: async (roomCode, roundNumber) => {
      await clearDrawing(roomCode, roundNumber)
      set({ strokes: [] })
    },

    subscribeToStrokes: (roomCode, roundNumber) => {
      unsubscribe = subscribeToDrawing(roomCode, roundNumber, (strokes) => {
        set({ strokes })
      })
    },

    unsubscribe: () => {
      unsubscribe?.()
      set({ strokes: [] })
    },
  }
})

export default useDrawingStore
```

---

## Performance Considerations

### Firestore Reads/Writes

- **createGame:** 1 read (uniqueness check) + 1 write
- **joinGame:** 1 read (game validation) + 1 write (player) + 1 write (player order)
- **startRound:** 1 write (game) + 1 write (round)
- **subscribeToGame:** 1 initial read + real-time updates (charged as reads)

### Optimization Tips

1. **Batch Operations:** Use `writeBatch()` for multiple writes
   ```typescript
   const batch = writeBatch(db)
   batch.update(playerRef1, { score: 100 })
   batch.update(playerRef2, { score: 200 })
   await batch.commit() // Counts as 2 writes, but atomic
   ```

2. **Limit Subscriptions:** Unsubscribe when components unmount
   ```typescript
   useEffect(() => {
     const unsubscribe = subscribeToGame(roomCode, callback)
     return () => unsubscribe() // Cleanup
   }, [roomCode])
   ```

3. **Debounce Drawing:** Don't save every stroke immediately
   ```typescript
   const debouncedSave = debounce(saveStroke, 100)
   ```

4. **Use Realtime DB for High-Frequency:** Drawing strokes use Realtime Database, not Firestore

---

## Security

All operations are protected by Firebase Security Rules:

- ✅ **Authentication Required:** All operations require anonymous auth
- ✅ **30 Player Limit:** Enforced in Firestore rules
- ✅ **Host Permissions:** Only host can modify game settings
- ✅ **Player Validation:** Name length, score >= 0, etc.
- ✅ **Score Integrity:** Scores can only increase (prevents cheating)

See `firestore.rules` and `database.rules.json` for full rule definitions.

---

## Testing

See `FIREBASE_SETUP.md` for testing instructions and examples.
