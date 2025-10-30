# Drawma Store Quick Reference

## Import Stores

```typescript
import {
  // Game Store
  useGameStore, useGamePhase, useTimer, useRoomCode,

  // Player Store
  usePlayerStore, useLocalPlayer, usePlayers, useLeaderboard,

  // Drawing Store
  useDrawingStore, useStrokes, useBrushSettings,

  // Submission Store
  useSubmissionStore, useAnswers, useScoreBreakdown
} from '@/stores'
```

## Common Patterns

### Get State (Read)
```typescript
// Use selector hooks (optimal performance)
const phase = useGamePhase()
const players = usePlayers()
const timer = useTimer()

// Or get state directly (less optimal)
const { roomCode, currentRound } = useGameStore()
```

### Call Actions (Write)
```typescript
// Get actions from store
const { startGame, nextPhase } = useGameStore()
const { addPlayer, updatePlayerScore } = usePlayerStore()
const { startStroke, endStroke } = useDrawingStore()
const { submitFakeAnswer, calculateScores } = useSubmissionStore()

// Call them
startGame()
addPlayer(newPlayer)
```

## Game Flow Cheat Sheet

### 1. Creating a Game
```typescript
const { createGame } = useGameStore.getState()
const { localPlayer } = usePlayerStore.getState()

const settings = { rounds: 5, drawTime: 90, guessTime: 45 }
const roomCode = await createGame(localPlayer!.id, settings)
```

### 2. Joining a Game
```typescript
const { joinGame } = useGameStore.getState()
const success = await joinGame("ABC123")
```

### 3. Starting the Game
```typescript
const { startGame, setPlayerOrder } = useGameStore.getState()
const { generateTurnOrder, getConnectedPlayers } = usePlayerStore.getState()

// Generate random turn order
const order = generateTurnOrder()
setPlayerOrder(order)

// Start game (transitions to drawing phase)
await startGame()
```

### 4. Drawing Phase
```typescript
const { startStroke, addPoint, endStroke } = useDrawingStore.getState()

// On mouse down
startStroke(x / canvas.width, y / canvas.height)

// On mouse move
addPoint(x / canvas.width, y / canvas.height)

// On mouse up
endStroke()
```

### 5. Submitting Fake Answers
```typescript
const { submitFakeAnswer } = useSubmissionStore.getState()
const { localPlayer } = usePlayerStore.getState()

submitFakeAnswer(localPlayer!.id, "My fake answer")
```

### 6. Preparing for Guessing
```typescript
const { prepareAnswersForGuessing } = useSubmissionStore.getState()
const { currentDrawerId, currentPrompt } = useGameStore.getState()

prepareAnswersForGuessing(currentPrompt!, currentDrawerId!)
```

### 7. Submitting Guesses
```typescript
const { submitGuess } = useSubmissionStore.getState()
const { localPlayer } = usePlayerStore.getState()

submitGuess(localPlayer!.id, selectedAnswerId)
```

### 8. Calculating Scores
```typescript
const { calculateScores } = useSubmissionStore.getState()
const { updatePlayerScore } = usePlayerStore.getState()
const { currentDrawerId, currentPrompt } = useGameStore.getState()

// Calculate scores
const breakdown = calculateScores(currentDrawerId!, currentPrompt!)

// Apply to players
breakdown.forEach(score => {
  updatePlayerScore(score.playerId, score.totalEarned)
})
```

### 9. Advancing to Next Round
```typescript
const { advanceRound } = useGameStore.getState()
const { reset: resetSubmissions } = useSubmissionStore.getState()
const { reset: resetDrawing } = useDrawingStore.getState()

// Clear previous round data
resetSubmissions()
resetDrawing()

// Advance to next drawer
advanceRound()
```

## Scoring Reference

```typescript
// Scoring rules
const CORRECT_GUESS = 1000       // Player guesses correctly
const DRAWER_BONUS = 1000        // Drawer gets per correct guess
const DECEPTION_BONUS = 500      // Per player fooled by fake answer

// Example:
// Real prompt: "Cat"
// Alice guesses "Cat" → Alice +1000
// Bob guesses "Dog" (fake by Charlie) → Charlie +500
// Drawer gets 1 correct guess → Drawer +1000
```

## Phase Timers

```typescript
// Fixed timers
const SUBMITTING_TIME = 30  // seconds
const RECAP_TIME = 15       // seconds

// Configurable timers (from settings)
settings.drawTime    // 60, 90, 120, or 180 seconds
settings.guessTime   // 30, 45, 60, or 90 seconds
```

## Validation Helpers

```typescript
import {
  validateGameSettings,
  canStartGame,
  canSubmitFakeAnswer,
  canSubmitGuess,
  isValidRoomCode
} from '@/lib/gameLogic'

// Validate settings before creating game
const { valid, error } = validateGameSettings(settings)

// Check if enough players
const { canStart, error } = canStartGame(players)

// Check permissions
const canSubmit = canSubmitFakeAnswer(playerId, drawerId, phase)
const canGuess = canSubmitGuess(playerId, drawerId, phase)
```

## Room Code Format

```typescript
// Valid: 3 uppercase letters + 3 numbers
"ABC123" ✓
"XYZ999" ✓

// Invalid
"abc123" ✗ (lowercase)
"AB123"  ✗ (too short)
"ABCD12" ✗ (wrong format)
```

## Prompts

```typescript
import { getRandomPrompt, getUnusedPrompt } from '@/lib/prompts'

// Get random prompt
const prompt = getRandomPrompt('easy')

// Get unused prompt (avoid repeats)
const prompt = getUnusedPrompt(usedPrompts, 'medium')
```

## Debugging

All stores have DevTools integration. Open Redux DevTools in browser to see:
- State snapshots
- Action history
- Time-travel debugging

Store names:
- `GameStore`
- `PlayerStore`
- `DrawingStore`
- `SubmissionStore`

## Testing

```bash
# Run all tests
npm test

# Run specific test file
npm test gameLogic

# Watch mode
npm test -- --watch
```

## Type Imports

```typescript
import type {
  Player,
  GamePhase,
  GameSettings,
  Stroke,
  Answer,
  ScoreBreakdown
} from '@/types'
```

## Common Gotchas

1. **Timer is client-side** - Use Firebase server timestamps for authoritative timing
2. **Drawer can't guess** - Check permissions before allowing submissions
3. **Normalized coordinates** - Always divide by canvas width/height when drawing
4. **Score manipulation** - Firebase security rules must prevent client-side score updates
5. **Undo limit** - Consider adding max undo stack size for long games

## Performance Tips

1. Use selector hooks instead of full store access
2. Memo expensive calculations in components
3. Debounce rapid user input (already done for strokes)
4. Batch Firebase writes when possible
5. Clean up subscriptions on unmount

---

For complete documentation, see:
- `/src/stores/README.md` - Full store documentation
- `ZUSTAND_IMPLEMENTATION_SUMMARY.md` - Complete implementation details
