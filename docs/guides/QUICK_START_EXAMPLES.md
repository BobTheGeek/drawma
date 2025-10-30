# Quick Start Code Examples

Copy-paste these examples to quickly integrate Firebase services with your Drawma app.

---

## Authentication

### Sign In User (Anonymous)
```typescript
import { ensureAuthenticated } from './services'

// Automatically signs in or returns existing user
const user = await ensureAuthenticated()
console.log('User ID:', user.uid)
```

### Listen to Auth State
```typescript
import { onAuthStateChanged } from './services'

const unsubscribe = onAuthStateChanged((user) => {
  if (user) {
    console.log('Signed in:', user.uid)
  } else {
    console.log('Signed out')
  }
})

// Cleanup
unsubscribe()
```

---

## Game Management

### Create New Game
```typescript
import { ensureAuthenticated, createGame } from './services'

const user = await ensureAuthenticated()

const roomCode = await createGame(user.uid, {
  rounds: 5,
  drawTime: 90,
  guessTime: 45
})

console.log(`Game created! Room code: ${roomCode}`)
```

### Join Existing Game
```typescript
import { ensureAuthenticated, joinGame } from './services'

const user = await ensureAuthenticated()

await joinGame('AB3XY9', {
  id: user.uid,
  name: 'Player Name',
  color: '#FF5733',
  avatar: 'base64_image_data_here',
  score: 0,
  isSpectator: false,
  connected: true,
  isHost: false
})

console.log('Successfully joined game!')
```

### Subscribe to Game Updates
```typescript
import { subscribeToGame } from './services'

const unsubscribe = subscribeToGame('AB3XY9', (game) => {
  if (game) {
    console.log('Game status:', game.status)
    console.log('Current round:', game.currentRound)
    console.log('Players:', game.playerOrder.length)
  }
})

// Cleanup
unsubscribe()
```

### Subscribe to Player List
```typescript
import { subscribeToPlayers } from './services'

const unsubscribe = subscribeToPlayers('AB3XY9', (players) => {
  console.log(`${players.length} players in game:`)
  players.forEach(p => {
    console.log(`  - ${p.name} (${p.score} points)`)
  })
})

// Cleanup
unsubscribe()
```

---

## Round Management

### Start New Round
```typescript
import { startRound, getRandomPrompt } from './services'

const game = await getGame('AB3XY9')
const prompt = await getRandomPrompt(game.usedPrompts, 'medium')

await startRound('AB3XY9', 1, 'drawer_player_id', prompt.text)

console.log(`Round started! Prompt: ${prompt.text}`)
```

### Submit Fake Answer
```typescript
import { submitFakeAnswer } from './services'

await submitFakeAnswer('AB3XY9', 1, 'player_id', 'A funny fake answer')
```

### Submit Guess
```typescript
import { submitGuess } from './services'

// Guess the real answer
await submitGuess('AB3XY9', 1, 'player_id', 'real')

// OR guess a fake answer
await submitGuess('AB3XY9', 1, 'player_id', 'other_player_id')
```

### Update Scores
```typescript
import { saveRoundScores } from './services'

await saveRoundScores('AB3XY9', 1, {
  'player1_id': 1000,  // Correct guess
  'player2_id': 500,   // Fooled someone
  'drawer_id': 2000,   // Two people guessed correctly
})
```

---

## Drawing Sync

### Save Drawing Stroke
```typescript
import { saveStroke } from './services'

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

### Subscribe to Drawing Updates
```typescript
import { subscribeToDrawing } from './services'

const unsubscribe = subscribeToDrawing('AB3XY9', 1, (strokes) => {
  console.log(`${strokes.length} strokes received`)

  // Clear canvas
  ctx.clearRect(0, 0, canvas.width, canvas.height)

  // Draw all strokes
  strokes.forEach(stroke => {
    ctx.beginPath()
    ctx.strokeStyle = stroke.color
    ctx.lineWidth = stroke.size

    stroke.points.forEach((point, i) => {
      if (i === 0) {
        ctx.moveTo(point.x, point.y)
      } else {
        ctx.lineTo(point.x, point.y)
      }
    })

    ctx.stroke()
  })
})

// Cleanup
unsubscribe()
```

### Clear Drawing
```typescript
import { clearDrawing } from './services'

await clearDrawing('AB3XY9', 1)
```

---

## Prompts

### Get Random Prompt
```typescript
import { getRandomPrompt } from './services'

// Any difficulty
const prompt = await getRandomPrompt(['used_prompt_id_1', 'used_prompt_id_2'])

// Specific difficulty
const easyPrompt = await getRandomPrompt([], 'easy')
const mediumPrompt = await getRandomPrompt([], 'medium')
const hardPrompt = await getRandomPrompt([], 'hard')

console.log('Draw:', prompt.text)
```

### Get Multiple Prompts
```typescript
import { getRandomPrompts } from './services'

const prompts = await getRandomPrompts(3, [], 'medium')

prompts.forEach(p => {
  console.log(`- ${p.text}`)
})
```

---

## Zustand Store Integration

### Game Store Example
```typescript
import { create } from 'zustand'
import {
  ensureAuthenticated,
  createGame,
  joinGame,
  subscribeToGame,
  subscribeToPlayers,
  leaveGame,
} from './services'
import type { GameSession, Player, GameSettings } from './types'

interface GameStore {
  roomCode: string | null
  game: GameSession | null
  players: Player[]

  createNewGame: (settings: GameSettings) => Promise<void>
  joinExistingGame: (roomCode: string, playerName: string) => Promise<void>
  leaveCurrentGame: () => Promise<void>
  cleanup: () => void
}

export const useGameStore = create<GameStore>((set, get) => {
  let unsubGame: (() => void) | null = null
  let unsubPlayers: (() => void) | null = null

  return {
    roomCode: null,
    game: null,
    players: [],

    createNewGame: async (settings) => {
      const user = await ensureAuthenticated()
      const roomCode = await createGame(user.uid, settings)

      unsubGame = subscribeToGame(roomCode, (game) => {
        set({ game })
      })

      unsubPlayers = subscribeToPlayers(roomCode, (players) => {
        set({ players })
      })

      set({ roomCode })
    },

    joinExistingGame: async (roomCode, playerName) => {
      const user = await ensureAuthenticated()

      await joinGame(roomCode, {
        id: user.uid,
        name: playerName,
        color: '#' + Math.floor(Math.random() * 16777215).toString(16),
        avatar: '', // Generate avatar
        score: 0,
        isSpectator: false,
        connected: true,
        isHost: false,
      })

      unsubGame = subscribeToGame(roomCode, (game) => {
        set({ game })
      })

      unsubPlayers = subscribeToPlayers(roomCode, (players) => {
        set({ players })
      })

      set({ roomCode })
    },

    leaveCurrentGame: async () => {
      const { roomCode } = get()
      if (roomCode) {
        const user = await ensureAuthenticated()
        await leaveGame(roomCode, user.uid)
        get().cleanup()
      }
    },

    cleanup: () => {
      unsubGame?.()
      unsubPlayers?.()
      unsubGame = null
      unsubPlayers = null
      set({ roomCode: null, game: null, players: [] })
    },
  }
})
```

### Drawing Store Example
```typescript
import { create } from 'zustand'
import { saveStroke, subscribeToDrawing, clearDrawing } from './services'
import type { Stroke } from './types'

interface DrawingStore {
  strokes: Stroke[]

  addStroke: (roomCode: string, roundNumber: number, stroke: Stroke) => Promise<void>
  clearCanvas: (roomCode: string, roundNumber: number) => Promise<void>
  subscribeToStrokes: (roomCode: string, roundNumber: number) => void
  cleanup: () => void
}

export const useDrawingStore = create<DrawingStore>((set) => {
  let unsubscribe: (() => void) | null = null

  return {
    strokes: [],

    addStroke: async (roomCode, roundNumber, stroke) => {
      await saveStroke(roomCode, roundNumber, stroke)
    },

    clearCanvas: async (roomCode, roundNumber) => {
      await clearDrawing(roomCode, roundNumber)
    },

    subscribeToStrokes: (roomCode, roundNumber) => {
      unsubscribe = subscribeToDrawing(roomCode, roundNumber, (strokes) => {
        set({ strokes })
      })
    },

    cleanup: () => {
      unsubscribe?.()
      unsubscribe = null
      set({ strokes: [] })
    },
  }
})
```

---

## React Component Examples

### Create Game Component
```typescript
import { useState } from 'react'
import { useGameStore } from './stores/gameStore'

function CreateGame() {
  const [rounds, setRounds] = useState(5)
  const [drawTime, setDrawTime] = useState(90)
  const [guessTime, setGuessTime] = useState(45)

  const createNewGame = useGameStore(state => state.createNewGame)
  const roomCode = useGameStore(state => state.roomCode)

  const handleCreate = async () => {
    await createNewGame({ rounds, drawTime, guessTime })
  }

  return (
    <div>
      <h2>Create Game</h2>

      <label>
        Rounds:
        <select value={rounds} onChange={e => setRounds(Number(e.target.value))}>
          <option value={3}>3</option>
          <option value={5}>5</option>
          <option value={7}>7</option>
          <option value={10}>10</option>
        </select>
      </label>

      <label>
        Draw Time:
        <select value={drawTime} onChange={e => setDrawTime(Number(e.target.value))}>
          <option value={60}>60s</option>
          <option value={90}>90s</option>
          <option value={120}>120s</option>
          <option value={180}>180s</option>
        </select>
      </label>

      <label>
        Guess Time:
        <select value={guessTime} onChange={e => setGuessTime(Number(e.target.value))}>
          <option value={30}>30s</option>
          <option value={45}>45s</option>
          <option value={60}>60s</option>
          <option value={90}>90s</option>
        </select>
      </label>

      <button onClick={handleCreate}>Create Game</button>

      {roomCode && <p>Room Code: {roomCode}</p>}
    </div>
  )
}
```

### Player List Component
```typescript
import { useGameStore } from './stores/gameStore'

function PlayerList() {
  const players = useGameStore(state => state.players)

  return (
    <div>
      <h3>Players ({players.length}/30)</h3>
      <ul>
        {players.map(player => (
          <li key={player.id}>
            <span style={{ color: player.color }}>●</span>
            {player.name}
            {player.isHost && ' 👑'}
            {!player.connected && ' 🔌'}
            - {player.score} pts
          </li>
        ))}
      </ul>
    </div>
  )
}
```

### Drawing Canvas Component
```typescript
import { useEffect, useRef } from 'react'
import { useDrawingStore } from './stores/drawingStore'

function DrawingCanvas({ roomCode, roundNumber, isDrawer }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const strokes = useDrawingStore(state => state.strokes)
  const addStroke = useDrawingStore(state => state.addStroke)
  const subscribeToStrokes = useDrawingStore(state => state.subscribeToStrokes)
  const cleanup = useDrawingStore(state => state.cleanup)

  useEffect(() => {
    subscribeToStrokes(roomCode, roundNumber)
    return () => cleanup()
  }, [roomCode, roundNumber])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    // Draw all strokes
    strokes.forEach(stroke => {
      ctx.beginPath()
      ctx.strokeStyle = stroke.color
      ctx.lineWidth = stroke.size

      stroke.points.forEach((point, i) => {
        if (i === 0) {
          ctx.moveTo(point.x, point.y)
        } else {
          ctx.lineTo(point.x, point.y)
        }
      })

      ctx.stroke()
    })
  }, [strokes])

  const handleDrawing = (e: React.MouseEvent) => {
    if (!isDrawer) return

    const canvas = canvasRef.current
    if (!canvas) return

    const rect = canvas.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    // Add point to current stroke
    // (Implement stroke batching logic here)

    addStroke(roomCode, roundNumber, {
      points: [{ x, y }],
      color: '#000000',
      size: 5
    })
  }

  return (
    <canvas
      ref={canvasRef}
      width={800}
      height={600}
      onMouseMove={handleDrawing}
      style={{ border: '1px solid black', cursor: isDrawer ? 'crosshair' : 'not-allowed' }}
    />
  )
}
```

---

## Error Handling

### Handle Errors Gracefully
```typescript
import { joinGame } from './services'

try {
  await joinGame('AB3XY9', playerData)
} catch (error) {
  if (error instanceof Error) {
    if (error.message.includes('not found')) {
      alert('Game not found. Check the room code.')
    } else if (error.message.includes('full')) {
      alert('Game is full (max 30 players)')
    } else if (error.message.includes('already started')) {
      alert('Game has already started')
    } else {
      alert(`Error joining game: ${error.message}`)
    }
  }
}
```

---

## Testing

### Test Game Creation
```typescript
import { ensureAuthenticated, createGame, getGame } from './services'

async function testGameCreation() {
  const user = await ensureAuthenticated()

  const roomCode = await createGame(user.uid, {
    rounds: 3,
    drawTime: 60,
    guessTime: 30
  })

  console.log('✓ Game created:', roomCode)

  const game = await getGame(roomCode)
  console.log('✓ Game fetched:', game?.status)

  if (game?.hostId === user.uid) {
    console.log('✓ Host ID matches')
  }
}

testGameCreation()
```

---

For complete documentation, see:
- `FIREBASE_SETUP.md` - Setup instructions
- `src/services/README.md` - Full API reference
- `FIREBASE_DELIVERABLES.md` - Complete deliverables list
