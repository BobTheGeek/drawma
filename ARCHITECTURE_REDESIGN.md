# Drawma Architecture Redesign: Simultaneous Drawing System

**Status:** Design Phase
**Priority:** CRITICAL
**Estimated Effort:** 8-12 hours across multiple domains

---

## Problem Statement

The current implementation uses a **turn-based drawing system** (one player draws while others watch), but Drawma's actual game mechanics require **simultaneous drawing** where ALL players draw different prompts at the same time.

### Current System (INCORRECT)
- One drawer per round (`currentDrawerId`)
- One prompt per round (`currentPrompt`)
- Sequential turn-based gameplay
- Players wait and watch the current drawer
- Round = one player's drawing turn

### Target System (CORRECT)
- All players draw simultaneously
- Each player gets a unique prompt
- Everyone draws at the same time
- After drawing, players submit fake answers for OTHER players' drawings
- Then everyone guesses which drawing matches which prompt
- Round = complete cycle where everyone has drawn, submitted, and guessed

---

## Game Flow (Corrected)

### Phase 1: Drawing Phase (60-90s)
- **ALL players** receive unique prompts
- **ALL players** draw simultaneously on their own canvas
- Each player **ONLY sees their own canvas** and prompt
- Timer shared across all players
- When timer expires, all drawings are locked

### Phase 2: Submitting Phase (30-45s)
- Each player sees **OTHER players' drawings** (not their own)
- For each drawing shown, player submits a "fake answer" (what they think the prompt might be)
- Goal: Make fake answers believable to fool other players
- Player cannot submit for their own drawing

### Phase 3: Guessing Phase (45-60s)
- For each drawing, players see:
  - The completed drawing
  - List of possible answers: **real prompt + fake answers from other players**
- Players guess which answer is the correct prompt
- Cannot guess on their own drawing

### Phase 4: Recap Phase (15s × number of players)
- Show results **for each drawing individually**:
  - Display the drawing
  - Reveal the correct prompt
  - Show who guessed correctly
  - Show who was fooled by fake answers
  - Award points
- Cycle through all players' drawings

### Phase 5: Final Results
- Show total scores
- Declare winner(s)

---

## Type System Changes

### NEW: Round Structure (Simultaneous Model)

```typescript
// NEW: Multi-player round structure
export interface Round {
  roundNumber: number

  // Each player's assigned prompt (playerId -> prompt text)
  prompts: Record<string, string>

  // Each player's completed drawing (playerId -> base64 image)
  drawings: Record<string, string>

  // Fake answers per drawing (drawingId/playerId -> Record<submitterId, answer>)
  fakeAnswers: Record<string, Record<string, string>>

  // Guesses per drawing (drawingId/playerId -> Record<guesserId, answerId>)
  guesses: Record<string, Record<string, string>>

  // Points earned this round (playerId -> points)
  scores: Record<string, number>

  // Metadata
  startedAt: number
  completedAt?: number
}
```

### OLD: Round Structure (Turn-based Model) - TO BE REMOVED

```typescript
// OLD - Single drawer model (INCORRECT)
export interface Round {
  roundNumber: number
  drawerId: string          // REMOVE: No single drawer
  prompt: string            // REMOVE: Multiple prompts needed
  drawing: string           // REMOVE: Multiple drawings needed
  fakeAnswers: Record<string, string>
  guesses: Record<string, string>
  scores: Record<string, number>
}
```

### Updated: GameSession

```typescript
// BEFORE
export interface GameSession {
  roomCode: string
  hostId: string
  status: 'lobby' | 'playing' | 'finished'
  settings: GameSettings
  currentRound: number
  currentDrawerId: string    // REMOVE
  currentPrompt: string      // REMOVE
  usedPrompts: string[]
  createdAt: number
  playerOrder: string[]      // REMOVE (no turns)
}

// AFTER
export interface GameSession {
  roomCode: string
  hostId: string
  status: 'lobby' | 'playing' | 'finished'
  settings: GameSettings
  currentRound: number
  currentPhase: GamePhase    // ADD: Explicit phase tracking
  usedPrompts: string[]
  createdAt: number
  // playerOrder removed - no turn order in simultaneous play
}
```

### New: Drawing Assignment Tracking

```typescript
// Track which player is viewing which drawing during submission/guessing
export interface DrawingSubmission {
  drawingPlayerId: string    // Who drew this
  drawingData: string        // Base64 image
  prompt: string             // The real prompt
  fakeAnswers: Array<{
    playerId: string
    answer: string
  }>
  guesses: Array<{
    playerId: string
    answerId: string         // Either 'real_prompt' or a fake answer ID
  }>
}
```

### Updated: DrawingData (Real-time sync)

```typescript
// BEFORE
export interface DrawingData {
  roomCode: string
  roundNumber: number
  strokes: Stroke[]         // Single player's strokes
}

// AFTER
export interface DrawingData {
  roomCode: string
  roundNumber: number
  playerId: string          // ADD: Which player's drawing
  strokes: Stroke[]         // This player's strokes
}
```

---

## Firebase Schema Changes

### Firestore Collections

#### `/games/{roomCode}` - Game Session
```typescript
{
  roomCode: string
  hostId: string
  status: 'lobby' | 'playing' | 'finished'
  settings: { rounds, drawTime, guessTime }
  currentRound: number
  currentPhase: GamePhase
  usedPrompts: string[]
  createdAt: number
}
```

#### `/games/{roomCode}/players/{playerId}` - Player Data
```typescript
{
  id: string
  name: string
  color: string
  avatar: string
  score: number
  isSpectator: boolean
  connected: boolean
  isHost: boolean
  joinedAt: timestamp
}
```

#### `/games/{roomCode}/rounds/{roundNumber}` - Round Data (NEW STRUCTURE)
```typescript
{
  roundNumber: number

  // Prompt assignments (playerId -> prompt text)
  prompts: {
    [playerId]: "Draw a confused octopus"
  }

  // Completed drawings (playerId -> base64 image)
  drawings: {
    [playerId]: "data:image/png;base64,..."
  }

  // Fake answers per drawing (drawingPlayerId -> { submitterId -> answer })
  fakeAnswers: {
    [drawingPlayerId]: {
      [submitterId]: "A tangled garden hose"
    }
  }

  // Guesses per drawing (drawingPlayerId -> { guesserId -> answerId })
  guesses: {
    [drawingPlayerId]: {
      [guesserId]: "real_prompt" | "fake_answer_id"
    }
  }

  // Points earned (playerId -> points)
  scores: {
    [playerId]: 2500
  }

  startedAt: timestamp
  completedAt?: timestamp
}
```

### Realtime Database Structure (Drawing Sync)

#### `/drawings/{roomCode}/{roundNumber}/{playerId}` - Per-player drawing strokes
```typescript
{
  strokes: [
    {
      points: [{ x: 10, y: 20 }, ...],
      color: "#FF6B6B",
      size: 5
    }
  ],
  updatedAt: timestamp
}
```

**Key Change:** Each player has their own drawing path instead of a single shared drawing.

---

## State Management Changes

### gameStore.ts Refactor

#### Remove:
- `currentDrawerId: string` - No single drawer
- `currentPrompt: string` - Multiple prompts per round
- `playerOrder: string[]` - No turn rotation

#### Add:
- `currentPhase: GamePhase` - Explicit phase tracking (no more inferring from drawer)
- `roundPrompts: Record<string, string>` - Prompt assignments for current round
- `roundDrawings: Record<string, string>` - Completed drawings for current round

#### Modified Methods:
```typescript
// BEFORE
startGame() -> sets currentDrawerId, currentPrompt

// AFTER
startGame() -> assigns prompts to ALL players, transitions to drawing phase

// BEFORE
advanceRound() -> moves to next drawer in playerOrder

// AFTER
advanceRound() -> increments round, assigns NEW prompts to all players
```

### drawingStore.ts Refactor

#### Change:
```typescript
// BEFORE - Single drawing state
interface DrawingState {
  strokes: Stroke[]
  // ...
}

// AFTER - Multi-player drawing state
interface DrawingState {
  // Local player's drawing
  localStrokes: Stroke[]

  // Other players' drawings (for viewing during submission/guessing)
  playerDrawings: Record<string, Stroke[]>

  // Current drawing being viewed (for submission/guessing phases)
  currentViewingPlayerId: string | null
}
```

### submissionStore.ts Refactor

#### Change:
```typescript
// BEFORE - Single set of answers
interface SubmissionState {
  fakeAnswers: Record<string, string>  // playerId -> answer
  guesses: Record<string, string>      // playerId -> answerId
  answers: Answer[]                    // Mixed answers for guessing
}

// AFTER - Answers per drawing
interface SubmissionState {
  // Fake answers per drawing (drawingPlayerId -> { submitterId -> answer })
  fakeAnswers: Record<string, Record<string, string>>

  // Guesses per drawing (drawingPlayerId -> { guesserId -> answerId })
  guesses: Record<string, Record<string, string>>

  // Answers for current drawing being viewed
  currentDrawingAnswers: Answer[]

  // Which drawing is being viewed
  currentDrawingPlayerId: string | null
}
```

---

## Component Changes

### DrawingPhase.tsx (MAJOR REBUILD)

#### BEFORE:
- Two views: Drawer view (with canvas) vs. Spectator view (watch drawing)
- Only one player draws at a time

#### AFTER:
- **Single view for ALL players**
- Everyone gets their own canvas
- Everyone sees their unique prompt
- No spectator view during drawing phase
- Display "X/Y players finished" progress indicator

```tsx
// NEW DrawingPhase structure
export function DrawingPhase() {
  const localPlayer = usePlayerStore(state => state.localPlayer)
  const myPrompt = useGameStore(state => state.roundPrompts[localPlayer.id])

  return (
    <GameLayout>
      {/* Show player's unique prompt */}
      <PromptDisplay prompt={myPrompt} />

      {/* Full drawing canvas for THIS player */}
      <DrawingCanvas
        color={localPlayer.color}
        onStrokeComplete={handleStroke}
      />

      {/* Drawing tools */}
      <DrawingToolbar />

      {/* Progress indicator */}
      <DrawingProgress finishedCount={3} totalPlayers={5} />
    </GameLayout>
  )
}
```

### SubmittingPhase.tsx (REBUILD)

#### NEW BEHAVIOR:
- Show carousel of OTHER players' drawings
- For each drawing, show text input for fake answer
- Navigate between drawings
- Track submission progress per drawing

```tsx
export function SubmittingPhase() {
  const [currentDrawingIndex, setCurrentDrawingIndex] = useState(0)
  const otherPlayersDrawings = useGameStore(state =>
    getOtherPlayersDrawings(state.roundDrawings, localPlayer.id)
  )

  return (
    <GameLayout>
      {/* Drawing carousel navigation */}
      <DrawingCarousel
        drawings={otherPlayersDrawings}
        currentIndex={currentDrawingIndex}
        onIndexChange={setCurrentDrawingIndex}
      />

      {/* Current drawing */}
      <DrawingViewer strokes={currentDrawing.strokes} />

      {/* Fake answer input for THIS drawing */}
      <FakeAnswerInput
        drawingPlayerId={currentDrawing.playerId}
        onSubmit={handleSubmitFakeAnswer}
        alreadySubmitted={hasSubmittedForDrawing(currentDrawing.playerId)}
      />

      {/* Progress: "3/4 drawings answered" */}
      <SubmissionProgress />
    </GameLayout>
  )
}
```

### GuessingPhase.tsx (REBUILD)

#### NEW BEHAVIOR:
- Show one drawing at a time (carousel through all players' drawings)
- For each drawing, show shuffled answers (real + fakes)
- Player selects answer, locks in guess
- Move to next drawing
- Skip own drawing automatically

```tsx
export function GuessingPhase() {
  const [currentDrawingIndex, setCurrentDrawingIndex] = useState(0)
  const allDrawings = useGameStore(state => state.roundDrawings)
  const currentDrawing = allDrawings[currentDrawingIndex]

  // Get answers for this specific drawing
  const answers = useSubmissionStore(state =>
    state.prepareAnswersForDrawing(currentDrawing.playerId)
  )

  return (
    <GameLayout>
      {/* Drawing carousel */}
      <DrawingCarousel
        drawings={allDrawings}
        currentIndex={currentDrawingIndex}
        onIndexChange={setCurrentDrawingIndex}
      />

      {/* Current drawing */}
      <DrawingViewer strokes={currentDrawing.strokes} />

      {/* Answer selection grid */}
      <AnswerGrid
        answers={answers}
        onSelect={handleGuess}
        selectedAnswerId={guesses[currentDrawing.playerId]}
        disabled={currentDrawing.playerId === localPlayer.id}
      />

      {/* Progress: "Guessed 3/4 drawings" */}
      <GuessProgress />
    </GameLayout>
  )
}
```

### RecapPhase.tsx (REBUILD)

#### NEW BEHAVIOR:
- Show results **one drawing at a time** (carousel style)
- For each drawing:
  - Display the drawing
  - Reveal the correct prompt
  - Show who guessed correctly (green checkmarks)
  - Show who was fooled and by which fake answer (red X's)
  - Display points earned by drawer, correct guessers, and deception authors
- Auto-advance through all drawings (15s each)
- Then proceed to next round or final results

```tsx
export function RecapPhase() {
  const [currentDrawingIndex, setCurrentDrawingIndex] = useState(0)
  const allDrawings = useGameStore(state => state.roundDrawings)
  const currentDrawing = allDrawings[currentDrawingIndex]
  const scoreBreakdown = useSubmissionStore(state =>
    state.getScoreBreakdownForDrawing(currentDrawing.playerId)
  )

  useEffect(() => {
    // Auto-advance every 15 seconds
    const timer = setTimeout(() => {
      if (currentDrawingIndex < allDrawings.length - 1) {
        setCurrentDrawingIndex(prev => prev + 1)
      } else {
        advanceToNextPhase() // All recaps shown, move on
      }
    }, 15000)

    return () => clearTimeout(timer)
  }, [currentDrawingIndex])

  return (
    <GameLayout>
      {/* Show which drawing we're reviewing */}
      <Badge>Drawing {currentDrawingIndex + 1} of {allDrawings.length}</Badge>

      {/* The drawing */}
      <DrawingViewer strokes={currentDrawing.strokes} />

      {/* Reveal correct prompt */}
      <PromptReveal prompt={currentDrawing.prompt} />

      {/* Show who guessed correctly */}
      <CorrectGuessersList players={scoreBreakdown.correctGuessers} />

      {/* Show fake answers that fooled people */}
      <DeceptionResults fakeAnswers={scoreBreakdown.successfulFakes} />

      {/* Points awarded breakdown */}
      <ScoreBreakdownDisplay breakdown={scoreBreakdown} />

      {/* Progress indicator */}
      <RecapProgress current={currentDrawingIndex + 1} total={allDrawings.length} />
    </GameLayout>
  )
}
```

---

## Firestore Service Method Changes

### New Methods Needed:

```typescript
// Assign prompts to all players for a round
export async function assignRoundPrompts(
  roomCode: string,
  roundNumber: number,
  playerIds: string[],
  usedPrompts: string[]
): Promise<Record<string, string>>

// Save a player's completed drawing
export async function savePlayerDrawing(
  roomCode: string,
  roundNumber: number,
  playerId: string,
  drawingData: string
): Promise<void>

// Submit fake answer for a specific drawing
export async function submitFakeAnswerForDrawing(
  roomCode: string,
  roundNumber: number,
  drawingPlayerId: string,
  submitterId: string,
  answer: string
): Promise<void>

// Submit guess for a specific drawing
export async function submitGuessForDrawing(
  roomCode: string,
  roundNumber: number,
  drawingPlayerId: string,
  guesserId: string,
  answerId: string
): Promise<void>

// Calculate and save scores for the entire round
export async function calculateAndSaveRoundScores(
  roomCode: string,
  roundNumber: number
): Promise<Record<string, number>>
```

### Deprecated Methods (Remove):

```typescript
startRound() // Remove - no single drawer
submitFakeAnswer() // Replace with submitFakeAnswerForDrawing()
submitGuess() // Replace with submitGuessForDrawing()
```

---

## Scoring Logic Changes

### Current Scoring (Single Drawing)
- Correct guess: +1000 pts
- Drawer gets: +1000 pts × correct guesses
- Fake answer author: +500 pts × fooled players

### New Scoring (Multiple Drawings)

**Per Drawing:**
- Players who guessed correctly: +1000 pts each
- Drawer of that drawing: +1000 pts × number of correct guesses
- Fake answer authors for that drawing: +500 pts × players fooled

**Round Total:**
- Sum of points from ALL drawings in the round
- Each player can earn points from:
  - Their own drawing (drawer bonus)
  - Correct guesses on other drawings
  - Fake answers that fooled people

**Example with 3 players (Alice, Bob, Carol):**

**Alice's Drawing:**
- Bob guesses correctly → Bob +1000, Alice +1000
- Carol guessed wrong (picked Bob's fake) → Bob +500

**Bob's Drawing:**
- Alice guesses correctly → Alice +1000, Bob +1000
- Carol guesses correctly → Carol +1000, Bob +1000

**Carol's Drawing:**
- Alice guesses wrong (picked Bob's fake) → Bob +500
- Bob guesses correctly → Bob +1000, Carol +1000

**Final Round Scores:**
- Alice: 3000 (1000 drawer + 1000 correct + 1000 correct)
- Bob: 5500 (2000 drawer + 1000 correct + 500 + 500 + 1500 deception)
- Carol: 2000 (1000 drawer + 1000 correct)

---

## Migration Strategy

### Phase 1: Type System (1-2 hours)
1. Update `src/types/index.ts` with new types
2. Keep old types with `@deprecated` comments temporarily
3. Create migration utility types if needed

### Phase 2: Firebase Schema (2-3 hours)
4. Update `src/services/firestore.ts` with new methods
5. Update Realtime DB structure in `src/services/realtime.ts`
6. Write data migration script (if needed for existing games)
7. Update Firebase security rules

### Phase 3: State Management (2-3 hours)
8. Refactor `src/stores/gameStore.ts`
9. Refactor `src/stores/drawingStore.ts`
10. Refactor `src/stores/submissionStore.ts`
11. Update `src/lib/gameLogic.ts` helper functions

### Phase 4: UI Components (3-4 hours)
12. Rebuild `src/features/gameplay/DrawingPhase.tsx`
13. Rebuild `src/features/gameplay/SubmittingPhase.tsx`
14. Rebuild `src/features/gameplay/GuessingPhase.tsx`
15. Rebuild `src/features/gameplay/RecapPhase.tsx`

### Phase 5: Integration & Testing (1-2 hours)
16. Test simultaneous drawing sync with multiple clients
17. Test submission flow with carousel navigation
18. Test guessing phase with multiple drawings
19. Test scoring across full round
20. E2E test complete game flow

---

## Testing Strategy

### Unit Tests
- `gameLogic.ts`: New prompt assignment logic
- `submissionStore.ts`: Multi-drawing submission tracking
- Scoring calculations for multiple drawings

### Integration Tests
- Firebase service methods for new schema
- State store synchronization with Firebase
- Drawing sync across multiple players

### E2E Tests (Playwright)
- Complete game flow with 3+ players
- All players draw simultaneously
- Fake answer submission for multiple drawings
- Guessing across all drawings
- Scoring and recap for full round

### Manual Testing Checklist
- [ ] 3 browser windows, all draw simultaneously
- [ ] Strokes sync in real-time across players
- [ ] Each player sees different prompt
- [ ] Submission phase shows carousel of other players' drawings
- [ ] Cannot submit fake answer for own drawing
- [ ] Guessing phase cycles through all drawings
- [ ] Cannot guess on own drawing
- [ ] Recap phase shows results for each drawing
- [ ] Scores calculated correctly across all drawings
- [ ] Winner declared correctly after multiple rounds

---

## Risk Assessment

### High Risk Areas
1. **Real-time sync complexity** - Multiple simultaneous canvas updates
2. **State consistency** - Ensuring all players see same game state
3. **Timer synchronization** - All players must transition phases together
4. **Data structure migration** - Existing games may break

### Mitigation Strategies
1. Implement robust error handling and reconnection logic
2. Use Firebase server timestamps for authoritative timing
3. Add comprehensive logging for debugging sync issues
4. Version the data schema and handle backwards compatibility
5. Implement optimistic UI updates with rollback on failure

---

## Success Criteria

- [ ] All players can draw simultaneously without conflicts
- [ ] Each player receives a unique, unused prompt
- [ ] Drawings sync in real-time across all clients
- [ ] Submission phase correctly shows all other players' drawings
- [ ] Players can submit fake answers for each drawing
- [ ] Guessing phase presents all drawings with mixed answers
- [ ] Recap phase cycles through all drawings, showing results
- [ ] Scoring accurately calculates points across all drawings
- [ ] Game flow completes without errors from lobby to final
- [ ] No Firebase quota exceeded errors with 10+ simultaneous players

---

## Next Steps

**Immediate Action:**
1. Get stakeholder approval on architectural design
2. Create detailed implementation tickets for each sub-agent
3. Begin with Phase 1 (Type System) - low risk, high value
4. Proceed sequentially through phases to minimize integration issues

**Agent Assignments:**
- **game-logic-engineer**: Phases 1, 2, 3 (data models and state)
- **frontend-engineer**: Phase 4 (component rebuilds)
- **canvas-engineer**: Drawing sync updates
- **devops-engineer**: Firebase schema updates and security rules
- **documentation-specialist**: Update docs and testing guides

**Estimated Timeline:**
- Design approval: 1 day
- Implementation: 3-5 days (depending on parallel work capacity)
- Testing & refinement: 2-3 days
- **Total: 1-2 weeks**

---

**Document Status:** Ready for Review
**Last Updated:** 2025-10-28
**Author:** Drawma Architect Supervisor
