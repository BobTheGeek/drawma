# Breaking Changes - Type System Migration

**Phase:** 1 of 5
**Status:** Requires fixes in subsequent phases
**Priority:** HIGH

---

## Critical Compilation Errors

These MUST be fixed before the application can run:

### 1. `/src/services/firestore.ts`

#### Line 87 - Missing `currentPhase` in GameSession creation
```typescript
// BEFORE (BROKEN):
const gameData: GameSession = {
  roomCode,
  hostId,
  status: 'lobby',
  settings,
  currentRound: 0,
  currentDrawerId: '',
  currentPrompt: '',
  usedPrompts: [],
  createdAt: Date.now(),
  playerOrder: []
}

// AFTER (FIX):
const gameData: GameSession = {
  roomCode,
  hostId,
  status: 'lobby',
  settings,
  currentRound: 0,
  currentPhase: 'lobby', // ADD THIS
  usedPrompts: [],
  createdAt: Date.now()
  // Remove: currentDrawerId, currentPrompt, playerOrder
}
```

#### Line 149 - `playerOrder` is now optional
```typescript
// BEFORE (BROKEN):
for (const playerId of game.playerOrder) { ... }

// AFTER (FIX):
for (const playerId of game.playerOrder ?? []) { ... }
// OR
if (game.playerOrder) {
  for (const playerId of game.playerOrder) { ... }
}
```

#### Line 220 - `playerOrder` possibly undefined
```typescript
// BEFORE (BROKEN):
const currentIndex = game.playerOrder.indexOf(...)

// AFTER (FIX):
const currentIndex = game.playerOrder?.indexOf(...) ?? -1
// OR check existence first
```

#### Line 284 - Round structure missing new required fields
```typescript
// BEFORE (BROKEN):
const roundData: Round = {
  roundNumber: game.currentRound + 1,
  drawerId: nextDrawerId,
  prompt: selectedPrompt.text,
  drawing: '',
  fakeAnswers: {},
  guesses: {},
  scores: {}
}

// AFTER (FIX):
const roundData: Round = {
  roundNumber: game.currentRound + 1,
  prompts: {},      // Will be populated by assignRoundPrompts()
  drawings: {},     // Will be populated as players complete drawings
  fakeAnswers: {},  // Nested: { drawingId: { submitterId: answer } }
  guesses: {},      // Nested: { drawingId: { guesserId: answerId } }
  scores: {},
  startedAt: Date.now()
  // Remove: drawerId, prompt, drawing
}
```

---

## Non-Critical Warnings

These allow compilation but should be fixed:

### 2. `/src/features/spectator/SpectatorView.tsx`

References deprecated fields:
- `game.currentDrawerId` - Use `game.currentPhase` instead
- `game.currentPrompt` - Use `round.prompts[playerId]` instead

### 3. `/src/lib/monitoring.ts`

Missing Sentry package imports (Lines 188, 193).

### 4. Test Files

- `/src/lib/__tests__/animations.test.ts` - Type assertion issues
- `/src/lib/__tests__/sounds.test.ts` - Unused variable

---

## Data Structure Changes Reference

### GameSession

| Field | Before | After | Status |
|-------|--------|-------|--------|
| `currentPhase` | N/A | `GamePhase` | ✅ REQUIRED |
| `currentDrawerId` | `string` | `string?` | ⚠️ DEPRECATED |
| `currentPrompt` | `string` | `string?` | ⚠️ DEPRECATED |
| `playerOrder` | `string[]` | `string[]?` | ⚠️ DEPRECATED |

### Round

| Field | Before | After | Status |
|-------|--------|-------|--------|
| `prompts` | N/A | `Record<string, string>` | ✅ REQUIRED |
| `drawings` | N/A | `Record<string, string>` | ✅ REQUIRED |
| `fakeAnswers` | `Record<string, string>` | `Record<string, Record<string, string>>` | ✅ UPDATED |
| `guesses` | `Record<string, string>` | `Record<string, Record<string, string>>` | ✅ UPDATED |
| `startedAt` | N/A | `number` | ✅ REQUIRED |
| `completedAt` | N/A | `number?` | ✅ OPTIONAL |
| `drawerId` | `string` | `string?` | ⚠️ DEPRECATED |
| `prompt` | `string` | `string?` | ⚠️ DEPRECATED |
| `drawing` | `string` | `string?` | ⚠️ DEPRECATED |

### DrawingData (Realtime DB)

| Field | Before | After | Status |
|-------|--------|-------|--------|
| `playerId` | N/A | `string` | ✅ REQUIRED |

---

## Fix Priority Order

1. **CRITICAL** - Fix `src/services/firestore.ts` (blocks app startup)
2. **HIGH** - Update spectator view (affects gameplay)
3. **MEDIUM** - Fix test files (affects CI/CD)
4. **LOW** - Clean up warnings (code quality)

---

## Verification Steps

After fixes are applied:

```bash
# 1. Verify TypeScript compilation
npx tsc --noEmit

# 2. Run unit tests
npm run test

# 3. Start dev server
npm run dev

# 4. Test basic game flow
# - Create game → Join → Start game → Verify no crashes
```

---

**Last Updated:** 2025-10-28
**Next Action:** Fix firestore.ts compilation errors in Phase 2
