# Type System Migration Summary - Phase 1 Complete

**Status:** ✅ Complete
**Date:** 2025-10-28
**File Modified:** `/Users/bobgibilaro/dev/drawma/src/types/index.ts`

---

## Overview

Phase 1 of the simultaneous drawing redesign has been completed. The type system has been updated to support multi-player simultaneous gameplay where ALL players draw at the same time with different prompts.

---

## Changes Made

### 1. Updated `GameSession` Interface

**Added Fields:**
- `currentPhase: GamePhase` - Explicit phase tracking for the game state

**Deprecated Fields (marked with @deprecated, made optional):**
- `currentDrawerId?: string` - No longer needed in simultaneous mode
- `currentPrompt?: string` - Replaced by per-player prompt assignments
- `playerOrder?: string[]` - No turn order in simultaneous drawing

**Rationale:** The game no longer has a single active drawer. All players participate simultaneously, so phase tracking is done explicitly rather than inferring from a current drawer.

---

### 2. Updated `Round` Interface

**NEW STRUCTURE - Multi-player simultaneous model:**

**Added Fields:**
```typescript
prompts: Record<string, string>                    // playerId -> assigned prompt
drawings: Record<string, string>                   // playerId -> base64 image data
fakeAnswers: Record<string, Record<string, string>> // drawingId -> (submitterId -> fake answer)
guesses: Record<string, Record<string, string>>     // drawingId -> (guesserId -> guessed answer)
scores: Record<string, number>                      // playerId -> points earned
startedAt: number                                   // Round start timestamp
completedAt?: number                                // Round completion timestamp (optional)
```

**Deprecated Fields (marked with @deprecated, made optional):**
- `drawerId?: string` - Replaced by `prompts` Record
- `prompt?: string` - Replaced by `prompts` Record (multiple prompts)
- `drawing?: string` - Replaced by `drawings` Record (multiple drawings)

**Key Changes:**
- **prompts**: Now a Record mapping each playerId to their unique prompt
- **drawings**: Now a Record mapping each playerId to their completed drawing
- **fakeAnswers**: Now nested Record - first key is the drawing owner's playerId, second key is the submitter's playerId
- **guesses**: Now nested Record - first key is the drawing owner's playerId, second key is the guesser's playerId
- **Timestamps**: Added explicit round lifecycle tracking

**Rationale:** A round now represents a complete cycle where all players draw, submit fake answers for others' drawings, and guess. This requires tracking multiple drawings, prompts, and submissions per round.

---

### 3. Updated `DrawingData` Interface (Real-time sync)

**Added Fields:**
- `playerId: string` - Identifies which player's drawing this is

**Rationale:** In simultaneous mode, each player has their own drawing path. The Realtime Database structure changes from `/drawings/{roomCode}/{roundNumber}` to `/drawings/{roomCode}/{roundNumber}/{playerId}` to support multiple concurrent drawings.

---

### 4. New Types Added

#### `FakeAnswerSubmission`
```typescript
interface FakeAnswerSubmission {
  playerId: string      // Who submitted this fake answer
  drawingId: string     // Which drawing it's for (drawer's playerId)
  fakeAnswer: string    // The fake answer text
  timestamp: number     // When it was submitted
}
```

**Purpose:** Track fake answer submissions during the submitting phase. Players submit fake answers for OTHER players' drawings to try to fool guessers.

---

#### `GuessSubmission`
```typescript
interface GuessSubmission {
  playerId: string        // Who is making this guess
  drawingId: string       // Which drawing they're guessing on
  guessedAnswer: string   // The answer ID they selected
  timestamp: number       // When they guessed
}
```

**Purpose:** Track guess submissions during the guessing phase. Players try to identify the correct prompt from a mix of real and fake answers.

---

#### `DrawingMetadata`
```typescript
interface DrawingMetadata {
  playerId: string    // Who created this drawing
  prompt: string      // The prompt they were given
  imageData: string   // Base64 encoded completed drawing
  timestamp: number   // When it was completed
}
```

**Purpose:** Package complete drawing information for storage and display during submission and guessing phases.

---

## Breaking Changes

The following files have TypeScript errors due to the type system changes and will need to be updated in subsequent phases:

### Critical Issues (Prevent Compilation):

1. **`src/services/firestore.ts`** (Lines 87, 149, 220, 284)
   - Line 87: Missing `currentPhase` when creating GameSession
   - Line 149: `playerOrder` is now optional, needs null check
   - Line 220: `playerOrder` possibly undefined, needs guard
   - Line 284: Creating Round with old structure (missing new required fields)

2. **`src/lib/monitoring.ts`** (Lines 188, 193)
   - Missing Sentry imports and type definitions

### Non-Critical Issues (Still compile with warnings):

3. **`src/features/spectator/SpectatorView.tsx`** (Multiple lines)
   - References to deprecated fields (`currentDrawerId`, `currentPrompt`)
   - Needs refactoring to use new phase-based approach

4. **`src/services/presence.ts`** (Lines 74, 119, 171)
   - Unused variables and missing error properties

5. **`src/services/reconnection.ts`** (Line 13)
   - Unused function declaration

6. **Test files** (`src/lib/__tests__/*.test.ts`)
   - Type assertion issues with animation tests
   - Need updates for new type signatures

---

## Next Steps - Phase 2: Firebase Schema Updates

The following Firebase service methods need to be updated:

### Methods to Create:
```typescript
// Assign unique prompts to all players
assignRoundPrompts(roomCode: string, roundNumber: number, playerIds: string[], usedPrompts: string[]): Promise<Record<string, string>>

// Save individual player's drawing
savePlayerDrawing(roomCode: string, roundNumber: number, playerId: string, drawingData: string): Promise<void>

// Submit fake answer for a specific drawing
submitFakeAnswerForDrawing(roomCode: string, roundNumber: number, drawingPlayerId: string, submitterId: string, answer: string): Promise<void>

// Submit guess for a specific drawing
submitGuessForDrawing(roomCode: string, roundNumber: number, drawingPlayerId: string, guesserId: string, answerId: string): Promise<void>

// Calculate and save scores for entire round
calculateAndSaveRoundScores(roomCode: string, roundNumber: number): Promise<Record<string, number>>
```

### Methods to Update:
```typescript
// Update to use currentPhase instead of currentDrawerId
createGame() - Add currentPhase: 'lobby'

// Update to initialize new Round structure
startRound() - Create prompts, drawings, fakeAnswers, guesses Records

// Update to work with multi-player rounds
advanceRound() - Assign new prompts to all players
```

### Methods to Remove/Deprecate:
```typescript
// No longer needed with simultaneous model
setCurrentDrawer()
getNextDrawer()
```

---

## Validation Checklist

- ✅ All new types are exported from `/src/types/index.ts`
- ✅ JSDoc comments added explaining purpose of each field
- ✅ Deprecated fields marked with @deprecated tags
- ✅ Types support 2-30 players (using Record<string, T>)
- ✅ Flexible data structures (Records) for variable player counts
- ✅ Timestamp tracking for debugging and analytics
- ⚠️ TypeScript compilation shows expected breaking changes in dependent files

---

## Testing Requirements for Phase 2+

Once Firebase services are updated:

1. **Unit Tests:**
   - Prompt assignment ensures uniqueness per player
   - Score calculation handles all drawing outcomes
   - Data structure serialization/deserialization

2. **Integration Tests:**
   - Multiple players can draw simultaneously
   - Fake answer submissions link correctly to drawings
   - Guessing phase retrieves correct answer sets per drawing
   - Round completion aggregates all player scores

3. **E2E Tests:**
   - Full game flow with 3+ simultaneous players
   - Verify no prompt collisions across players
   - Validate submission and guessing workflows
   - Confirm scoring accuracy after full round

---

## Migration Impact Assessment

### Low Risk:
- Type definitions are isolated changes
- Deprecated fields remain for backward compatibility
- New types are additive, not destructive

### Medium Risk:
- Firestore service layer needs significant refactoring
- State management stores will require restructuring
- Component logic must adapt to multi-player model

### High Risk:
- Real-time drawing synchronization complexity increases
- Race conditions possible with concurrent writes
- Score calculation complexity grows with player count

### Mitigation Strategies:
1. Implement gradual rollout with feature flags
2. Use Firebase transactions for critical writes
3. Add comprehensive error handling and rollback logic
4. Test extensively with max player count (30 players)

---

## Success Criteria (Phase 1)

- ✅ Round interface supports multi-player drawings
- ✅ GameSession removes turn-based fields
- ✅ New types support submission and guessing workflows
- ✅ Types are well-documented with JSDoc
- ⚠️ TypeScript compilation shows expected breaking changes (will be fixed in Phase 2-4)

**Phase 1 Status:** COMPLETE ✅

All type system changes have been successfully implemented. The breaking changes identified are expected and will be resolved as we progress through subsequent phases of the migration.

---

**Next Agent:** Firebase/Backend Engineer - Phase 2: Update Firebase schema and service methods
