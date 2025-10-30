# Phase 2 Quick Reference: Multi-Player Firebase Functions

**Quick lookup for developers implementing simultaneous drawing gameplay**

---

## Import Statement

```typescript
import {
  // Multi-player functions
  assignPromptsToPlayers,
  createMultiPlayerRound,
  savePlayerDrawing,
  submitFakeAnswerForDrawing,
  submitGuessForDrawing,
  calculateAndSaveRoundScores,
  getRoundDrawings,
  getRoundPrompts,
} from '@/services/firestore'

import {
  // Real-time drawing sync
  savePlayerStroke,
  subscribeToPlayerDrawing,
  getPlayerDrawing,
  clearPlayerDrawing,
  getAllPlayersDrawings,
} from '@/services/realtime'
```

---

## Common Workflows

### 1. Starting a Multi-Player Round

```typescript
// Step 1: Get all player IDs
const playerIds = activePlayers.map(p => p.id)

// Step 2: Assign unique prompts
const prompts = await assignPromptsToPlayers(roomCode, playerIds)
// Result: { "player1": "Draw X", "player2": "Draw Y", ... }

// Step 3: Create round with prompts
await createMultiPlayerRound(roomCode, roundNumber, prompts)

// Step 4: Transition to drawing phase
await updateGamePhase(roomCode, 'drawing')
```

---

### 2. Drawing Phase (Real-time Sync)

```typescript
// Save strokes as player draws
const handleStroke = async (stroke: Stroke) => {
  await savePlayerStroke(roomCode, roundNumber, localPlayerId, stroke)
}

// Subscribe to own drawing (optional, for undo)
const unsubscribe = subscribeToPlayerDrawing(
  roomCode,
  roundNumber,
  localPlayerId,
  (strokes) => setLocalStrokes(strokes)
)

// At end of drawing time, save final image
const canvasData = canvas.toDataURL('image/png')
await savePlayerDrawing(roomCode, roundNumber, localPlayerId, canvasData)
```

---

### 3. Submission Phase (Fake Answers)

```typescript
// Get all drawings for the round
const drawings = await getRoundDrawings(roomCode, roundNumber)

// For each OTHER player's drawing, submit a fake answer
for (const [drawingPlayerId, drawingData] of Object.entries(drawings)) {
  if (drawingPlayerId !== localPlayerId) {
    await submitFakeAnswerForDrawing(
      roomCode,
      roundNumber,
      drawingPlayerId,
      localPlayerId,
      fakeAnswers[drawingPlayerId]
    )
  }
}
```

---

### 4. Guessing Phase

```typescript
// Get all drawings
const drawings = await getRoundDrawings(roomCode, roundNumber)

// For each drawing, show answers and let player guess
for (const [drawingPlayerId, drawingData] of Object.entries(drawings)) {
  if (drawingPlayerId !== localPlayerId) {
    // Get real prompt and fake answers
    const prompts = await getRoundPrompts(roomCode, roundNumber)
    const fakeAnswers = await getDrawingFakeAnswers(roomCode, roundNumber, drawingPlayerId)

    // Mix and shuffle answers
    const allAnswers = [
      { id: 'real_prompt', text: prompts[drawingPlayerId], isCorrect: true },
      ...Object.entries(fakeAnswers).map(([id, text]) => ({
        id,
        text,
        isCorrect: false
      }))
    ].sort(() => Math.random() - 0.5)

    // Player selects answer
    const selectedAnswerId = await showAnswersAndWaitForSelection(allAnswers)

    // Submit guess
    await submitGuessForDrawing(
      roomCode,
      roundNumber,
      drawingPlayerId,
      localPlayerId,
      selectedAnswerId
    )
  }
}
```

---

### 5. Scoring Phase

```typescript
// Calculate scores for the entire round
const roundScores = await calculateAndSaveRoundScores(roomCode, roundNumber)

// Result: { "player1": 2500, "player2": 2000, "player3": 1500 }
// Player scores are automatically updated in Firestore

// Display recap for each drawing
const prompts = await getRoundPrompts(roomCode, roundNumber)
const drawings = await getRoundDrawings(roomCode, roundNumber)

for (const [playerId, drawingData] of Object.entries(drawings)) {
  const guesses = await getDrawingGuesses(roomCode, roundNumber, playerId)
  const fakeAnswers = await getDrawingFakeAnswers(roomCode, roundNumber, playerId)

  // Show drawing, prompt, who guessed correctly, who was fooled
  showRecapForDrawing({
    drawing: drawingData,
    prompt: prompts[playerId],
    guesses,
    fakeAnswers,
    pointsEarned: roundScores[playerId]
  })
}
```

---

## Function Reference Table

| Function | Purpose | Returns | Usage Phase |
|----------|---------|---------|-------------|
| `assignPromptsToPlayers()` | Assign unique prompts | `Record<playerId, prompt>` | Round start |
| `createMultiPlayerRound()` | Initialize round | `void` | Round start |
| `savePlayerStroke()` | Save drawing stroke | `void` | Drawing phase |
| `savePlayerDrawing()` | Save final drawing | `void` | Drawing phase end |
| `subscribeToPlayerDrawing()` | Watch drawing updates | `Unsubscribe function` | Drawing phase |
| `getRoundDrawings()` | Get all drawings | `Record<playerId, drawing>` | Submit/Guess/Recap |
| `submitFakeAnswerForDrawing()` | Submit fake answer | `void` | Submission phase |
| `submitGuessForDrawing()` | Submit guess | `void` | Guessing phase |
| `calculateAndSaveRoundScores()` | Calculate scores | `Record<playerId, points>` | Scoring phase |
| `getRoundPrompts()` | Get prompt assignments | `Record<playerId, prompt>` | Any phase |
| `getDrawingFakeAnswers()` | Get fake answers | `Record<submitterId, answer>` | Guess/Recap |
| `getDrawingGuesses()` | Get guesses | `Record<guesserId, answerId>` | Recap phase |

---

## Data Structure Quick Reference

### Round Document
```typescript
{
  roundNumber: 1,
  prompts: { [playerId]: "prompt text" },
  drawings: { [playerId]: "data:image/png;base64,..." },
  fakeAnswers: {
    [drawingPlayerId]: {
      [submitterId]: "fake answer"
    }
  },
  guesses: {
    [drawingPlayerId]: {
      [guesserId]: "real_prompt" | submitterId
    }
  },
  scores: { [playerId]: points },
  startedAt: timestamp
}
```

### Realtime Drawing Path
```
/drawings/{roomCode}/{roundNumber}/{playerId}/strokes
```

---

## Error Handling

```typescript
try {
  await assignPromptsToPlayers(roomCode, playerIds)
} catch (error) {
  if (error.message.includes('not enough unused prompts')) {
    // Not enough prompts in database
    showError('Not enough prompts available. Please add more prompts.')
  } else if (error.message.includes('Game not found')) {
    // Game doesn't exist
    showError('Game session not found.')
  } else {
    // Generic error
    console.error('Error assigning prompts:', error)
    showError('Failed to start round. Please try again.')
  }
}
```

---

## Security Notes

### Firestore Permissions
- ✅ Any authenticated player can read game data
- ✅ Any player in game can update round data
- ✅ Players can only update their own player document
- ❌ Players cannot modify scores directly (only via `calculateAndSaveRoundScores`)

### Realtime Database Permissions
- ✅ Any authenticated player can read drawings
- ✅ Players can only write to their own drawing path
- ❌ Players cannot modify other players' drawings

---

## Performance Tips

1. **Batch Reads:** Use `getRoundDrawings()` once instead of calling `getPlayerDrawing()` for each player

2. **Subscription Management:** Unsubscribe when component unmounts
   ```typescript
   useEffect(() => {
     const unsubscribe = subscribeToPlayerDrawing(...)
     return () => unsubscribe()
   }, [roomCode, roundNumber, playerId])
   ```

3. **Optimize Stroke Saves:** Consider debouncing or throttling stroke saves
   ```typescript
   const debouncedSaveStroke = debounce(savePlayerStroke, 100)
   ```

4. **Parallel Operations:** Use `Promise.all()` for independent operations
   ```typescript
   await Promise.all([
     getRoundDrawings(roomCode, roundNumber),
     getRoundPrompts(roomCode, roundNumber)
   ])
   ```

---

## Common Pitfalls

### ❌ DON'T: Mix old and new functions
```typescript
// BAD: Creates inconsistent data
await startRound(roomCode, 1, drawerId, prompt) // Old structure
await savePlayerStroke(roomCode, 1, playerId, stroke) // New structure
```

### ✅ DO: Use all old OR all new
```typescript
// GOOD: Consistent new structure
await createMultiPlayerRound(roomCode, 1, prompts)
await savePlayerStroke(roomCode, 1, playerId, stroke)
```

### ❌ DON'T: Forget to filter own drawing
```typescript
// BAD: Player submits fake answer for own drawing
for (const playerId of allPlayerIds) {
  await submitFakeAnswerForDrawing(roomCode, round, playerId, localId, answer)
}
```

### ✅ DO: Skip own drawing
```typescript
// GOOD: Skip own drawing
for (const playerId of allPlayerIds) {
  if (playerId !== localPlayerId) {
    await submitFakeAnswerForDrawing(roomCode, round, playerId, localId, answer)
  }
}
```

### ❌ DON'T: Call calculateScores before all guesses are in
```typescript
// BAD: Incomplete data
await submitGuessForDrawing(...)
await calculateAndSaveRoundScores(roomCode, roundNumber) // Some players haven't guessed yet!
```

### ✅ DO: Wait for all players to complete guessing
```typescript
// GOOD: All guesses collected
const allGuesses = await getAllGuessesForRound(roomCode, roundNumber)
if (allGuesses.length === expectedGuessCount) {
  await calculateAndSaveRoundScores(roomCode, roundNumber)
}
```

---

## Testing Snippets

### Test Prompt Assignment
```typescript
const roomCode = 'TEST123'
const playerIds = ['player1', 'player2', 'player3']
const prompts = await assignPromptsToPlayers(roomCode, playerIds)

console.log('Assigned prompts:', prompts)
// Expected: { player1: "prompt1", player2: "prompt2", player3: "prompt3" }

// Verify uniqueness
const uniquePrompts = new Set(Object.values(prompts))
console.assert(uniquePrompts.size === playerIds.length, 'Prompts should be unique')
```

### Test Score Calculation
```typescript
// Setup: Create round, submit fake answers and guesses
await createMultiPlayerRound(roomCode, 1, prompts)
await submitFakeAnswerForDrawing(roomCode, 1, 'player1', 'player2', 'fake1')
await submitGuessForDrawing(roomCode, 1, 'player1', 'player2', 'real_prompt')

// Calculate scores
const scores = await calculateAndSaveRoundScores(roomCode, 1)

console.log('Round scores:', scores)
// Expected: player1 gets drawer bonus, player2 gets correct guess bonus
```

---

## Debugging Checklist

- [ ] Check Firebase console for data structure
- [ ] Verify player IDs match exactly (case-sensitive)
- [ ] Confirm round number is correct
- [ ] Check security rules allow operation
- [ ] Verify user is authenticated
- [ ] Check network tab for failed requests
- [ ] Look for error messages in console
- [ ] Verify data exists before reading (handle null/undefined)

---

**For full details, see:** `/Users/bobgibilaro/dev/drawma/PHASE_2_IMPLEMENTATION_SUMMARY.md`
