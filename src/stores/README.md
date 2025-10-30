# Drawma State Management

Complete Zustand store implementation for the Drawma multiplayer drawing game.

## Architecture Overview

The state management system is split into four specialized stores:

1. **Game Store** - Game session, phases, rounds, and timers
2. **Player Store** - Player management, scores, and turn order
3. **Drawing Store** - Canvas drawing operations and stroke synchronization
4. **Submission Store** - Fake answers, guesses, and score calculations

## Store Details

### 1. Game Store (`gameStore.ts`)

Manages the core game session lifecycle and phase transitions.

**Key State:**
- `roomCode` - 6-character room code (XXX999 format)
- `phase` - Current game phase (lobby, drawing, submitting, guessing, recap, final)
- `currentRound` - Round number (1 to settings.rounds)
- `currentDrawerId` - ID of the active drawer
- `timer` - Countdown timer in seconds
- `settings` - Game configuration (rounds, drawTime, guessTime)
- `playerOrder` - Array of player IDs in turn order

**Key Actions:**
- `createGame(hostId, settings)` - Create new game session
- `joinGame(roomCode)` - Join existing game
- `startGame()` - Start the game (lobby → drawing)
- `nextPhase()` - Advance to next phase
- `advanceRound()` - Move to next drawer
- `startTimer()` / `stopTimer()` - Timer control

**Phase Flow:**
```
lobby → drawing → submitting → guessing → recap → [next round or final]
```

**Timer Durations:**
- Drawing: configurable (60/90/120/180s)
- Submitting: fixed 30s
- Guessing: configurable (30/45/60/90s)
- Recap: fixed 15s

### 2. Player Store (`playerStore.ts`)

Manages all players, their scores, and the local player state.

**Key State:**
- `localPlayer` - Current user (persisted to localStorage)
- `players` - All players in the session
- `spectators` - Players who joined after game started

**Key Actions:**
- `setLocalPlayer(player)` - Set current user
- `addPlayer(player)` - Add player to session
- `removePlayer(playerId)` - Handle disconnect
- `updatePlayerScore(playerId, points)` - Add points to player
- `assignPlayerColor()` - Get unused color from palette
- `generateTurnOrder()` - Randomize player drawing order
- `getLeaderboard()` - Get players sorted by score

**Features:**
- 30 distinct player colors
- localStorage persistence for local player
- Automatic color assignment
- Connection status tracking

### 3. Drawing Store (`drawingStore.ts`)

Manages canvas drawing operations and stroke data.

**Key State:**
- `strokes` - Array of completed strokes
- `currentStroke` - Stroke being actively drawn
- `brushSize` - Brush size (1-50 pixels)
- `brushColor` - Hex color code
- `undoStack` / `redoStack` - Undo/redo history

**Key Actions:**
- `startStroke(x, y)` - Begin new stroke
- `addPoint(x, y)` - Add point to current stroke
- `endStroke()` - Complete and save stroke
- `undoLastStroke()` / `redoStroke()` - Undo/redo
- `clearCanvas()` - Remove all strokes
- `setBrushSize(size)` - Change brush size
- `getCanvasAsImage(canvas)` - Export to base64

**Technical Details:**
- Coordinates normalized (0-1) for resolution independence
- Stroke point batching (50ms debounce) for performance
- Undo/redo with full history stacks
- Real-time stroke synchronization via Firebase

### 4. Submission Store (`submissionStore.ts`)

Manages fake answers, guessing, and score calculations.

**Key State:**
- `fakeAnswers` - Map of playerId → answer text
- `guesses` - Map of playerId → answerId
- `answers` - Mixed real + fake answers (randomized)
- `scoreBreakdown` - Score details for recap phase

**Key Actions:**
- `submitFakeAnswer(playerId, answer)` - Submit fake answer
- `submitGuess(playerId, answerId)` - Submit guess
- `prepareAnswersForGuessing(realPrompt, drawerId)` - Mix answers
- `calculateScores(drawerId, realPrompt)` - Calculate round scores
- `getRoundStats()` - Get statistics (correct guesses, most popular fake, etc.)

**Scoring Rules (Exact Implementation):**

1. **Correct Guess**: +1000 points
   - Each player who guesses the real prompt earns 1000 pts

2. **Drawer Bonus**: +1000 points per correct guess
   - Drawer earns 1000 pts × (number of players who guessed correctly)

3. **Deception Bonus**: +500 points per fooled player
   - Player earns 500 pts × (number of players who guessed their fake answer)

**Example Scenario:**
```
Players: Drawer, Alice, Bob, Charlie
Real prompt: "Cat"
Fake answers: Alice → "Dog", Bob → "Mouse"
Guesses: Alice → "Cat" (correct), Bob → "Dog" (Alice's fake), Charlie → "Cat" (correct)

Scores:
- Alice: 1000 (correct guess)
- Bob: 0 (guessed wrong)
- Charlie: 1000 (correct guess)
- Drawer: 2000 (2 correct guesses × 1000)
- Alice (deception): +500 (Bob fooled by her fake) → Total: 1500
```

## Usage Examples

### Basic Setup

```typescript
import { useGameStore, usePlayerStore } from '@/stores'

function GameComponent() {
  // Get state with selectors (prevents unnecessary re-renders)
  const phase = useGamePhase()
  const timer = useTimer()
  const players = usePlayers()

  // Get actions
  const { startGame, nextPhase } = useGameStore()

  return (
    <div>
      <p>Phase: {phase}</p>
      <p>Timer: {timer.timer}s</p>
      <button onClick={startGame}>Start Game</button>
    </div>
  )
}
```

### Creating a Game

```typescript
import { useGameStore, usePlayerStore } from '@/stores'

async function createNewGame() {
  const { createGame } = useGameStore.getState()
  const { localPlayer } = usePlayerStore.getState()

  const settings = {
    rounds: 5,
    drawTime: 90,
    guessTime: 45,
  }

  const roomCode = await createGame(localPlayer!.id, settings)
  console.log('Room created:', roomCode)
}
```

### Drawing Flow

```typescript
import { useDrawingStore } from '@/stores'

function Canvas() {
  const { startStroke, addPoint, endStroke } = useDrawingStore()
  const strokes = useAllStrokes() // Includes current stroke

  const handleMouseDown = (e: MouseEvent) => {
    const x = e.offsetX / canvas.width // Normalize
    const y = e.offsetY / canvas.height
    startStroke(x, y)
  }

  const handleMouseMove = (e: MouseEvent) => {
    const x = e.offsetX / canvas.width
    const y = e.offsetY / canvas.height
    addPoint(x, y)
  }

  const handleMouseUp = () => {
    endStroke()
  }

  // Render strokes...
}
```

### Submitting and Guessing

```typescript
import { useSubmissionStore, useGameStore } from '@/stores'

function SubmitFakeAnswer() {
  const { submitFakeAnswer } = useSubmissionStore()
  const { localPlayer } = usePlayerStore()
  const [answer, setAnswer] = useState('')

  const handleSubmit = () => {
    submitFakeAnswer(localPlayer!.id, answer)
  }

  return (
    <input
      value={answer}
      onChange={(e) => setAnswer(e.target.value)}
      placeholder="Enter your fake answer"
    />
  )
}

function GuessingPhase() {
  const answers = useAnswers()
  const { submitGuess, setSelectedAnswer } = useSubmissionStore()
  const { localPlayer } = usePlayerStore()

  const handleGuess = (answerId: string) => {
    setSelectedAnswer(answerId)
    submitGuess(localPlayer!.id, answerId)
  }

  return (
    <div>
      {answers.map((answer) => (
        <button key={answer.id} onClick={() => handleGuess(answer.id)}>
          {answer.text}
        </button>
      ))}
    </div>
  )
}
```

### Score Calculation

```typescript
import { useSubmissionStore, usePlayerStore } from '@/stores'

function RecapPhase() {
  const { calculateScores } = useSubmissionStore()
  const { updatePlayerScore } = usePlayerStore()
  const { currentDrawerId, currentPrompt } = useGameStore()

  useEffect(() => {
    // Calculate scores at start of recap
    const breakdown = calculateScores(currentDrawerId!, currentPrompt!)

    // Apply scores to players
    breakdown.forEach((score) => {
      updatePlayerScore(score.playerId, score.totalEarned)
    })
  }, [])

  const scoreBreakdown = useScoreBreakdown()

  return (
    <div>
      {scoreBreakdown.map((score) => (
        <div key={score.playerId}>
          <h3>{score.playerName}</h3>
          {score.correctGuesses > 0 && <p>Correct: +{score.correctGuesses}</p>}
          {score.drawerBonus > 0 && <p>Drawer: +{score.drawerBonus}</p>}
          {score.deceptionBonus > 0 && <p>Deception: +{score.deceptionBonus}</p>}
          <p>Total: +{score.totalEarned}</p>
        </div>
      ))}
    </div>
  )
}
```

## Firebase Integration Points

The stores are designed to integrate with Firebase services. Below are the expected integration points:

### Realtime Database Structure

```
/games/{roomCode}/
  /session
    - hostId
    - status
    - settings
    - currentRound
    - currentDrawerId
    - currentPrompt
    - playerOrder

  /players/{playerId}
    - name
    - color
    - avatar
    - score
    - connected
    - isHost

  /drawing/{roundNumber}
    /strokes/[...]

  /submissions/{roundNumber}
    /fakeAnswers/{playerId}
    /guesses/{playerId}
```

### Service Function Signatures (Expected)

```typescript
// Game services
await firebaseService.createGame(roomCode, hostId, settings)
await firebaseService.getGameSession(roomCode)
await firebaseService.startGame(roomCode)
await firebaseService.advanceRound(roomCode, nextDrawerId)

// Player services
await firebaseService.addPlayer(roomCode, player)
await firebaseService.updatePlayer(player)
await firebaseService.updatePlayerScore(playerId, points)
await firebaseService.removePlayer(roomCode, playerId)

// Drawing services
await firebaseService.saveStroke(roomCode, roundNumber, stroke)
await firebaseService.syncStrokePoints(roomCode, roundNumber, points)
await firebaseService.updateStrokes(roomCode, roundNumber, strokes)
await firebaseService.clearDrawing(roomCode, roundNumber)

// Subscription pattern
const unsubscribe = firebaseService.subscribeToDrawing(
  roomCode,
  roundNumber,
  (strokes) => {
    useDrawingStore.getState().loadStrokes(strokes)
  }
)
```

## Performance Considerations

1. **Selector Hooks**: Use provided selector hooks to prevent unnecessary re-renders
   ```typescript
   // Good: Only re-renders when phase changes
   const phase = useGamePhase()

   // Bad: Re-renders on any game store change
   const phase = useGameStore((state) => state.phase)
   ```

2. **Stroke Batching**: Drawing store automatically batches stroke points every 50ms to reduce Firebase writes

3. **Immutable Updates**: All state updates use immutable patterns for React optimization

4. **DevTools**: All stores include Zustand DevTools integration for debugging

## Testing

Comprehensive unit tests are provided in `/src/lib/__tests__/gameLogic.test.ts`.

Run tests:
```bash
npm test gameLogic
```

Test coverage includes:
- All scoring scenarios (37 tests total)
- Phase transitions
- Turn order generation
- Input validation
- Edge cases (ties, disconnections, etc.)

## Type Safety

All stores are fully typed with TypeScript. Import types from `/src/types/index.ts`:

```typescript
import type { Player, GamePhase, GameSettings, ScoreBreakdown } from '@/types'
```

## Troubleshooting

### Timer not syncing between clients
- Timer runs locally but phase transitions should be server-authoritative
- Use Firebase server timestamps for critical state changes

### Score calculation mismatch
- Run unit tests to verify scoring logic
- Check that drawer is excluded from guessing
- Ensure fake answers are properly attributed to authors

### Canvas drawing performance issues
- Verify stroke point debouncing (50ms)
- Use normalized coordinates (0-1)
- Consider throttling rapid mouse movements

### State not persisting
- Check localStorage for player data
- Verify Firebase connection
- Ensure proper subscription cleanup

## Next Steps

1. **Firebase Integration**: Implement Firebase service layer and connect to stores
2. **Optimistic Updates**: Add rollback logic for failed Firebase writes
3. **Conflict Resolution**: Handle concurrent state modifications
4. **Disconnect Handling**: Implement reconnection logic with state recovery
5. **Security Rules**: Define Firebase rules to prevent client-side score manipulation

## License

MIT
