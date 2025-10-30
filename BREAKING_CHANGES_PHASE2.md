# Phase 2 Breaking Changes and Migration Guide

**Date:** 2025-10-28
**Phase:** 2 - Firebase Services Update
**Impact Level:** 🟢 LOW (Backwards Compatible)

---

## Summary

✅ **GOOD NEWS:** Phase 2 introduces **ZERO breaking changes** to existing functionality.

All new functions are additive, and existing functions continue to work as before. However, developers should be aware of the new functions available and plan to migrate away from old patterns in future phases.

---

## What Changed

### Added (Not Breaking)

#### New Firestore Functions:
1. `assignPromptsToPlayers()` - Multi-player prompt assignment
2. `createMultiPlayerRound()` - Creates multi-player round structure
3. `saveRoundDrawings()` - Saves all drawings at once
4. `savePlayerDrawing()` - Saves individual player drawing
5. `getRoundDrawings()` - Gets all drawings for round
6. `submitFakeAnswerForDrawing()` - Submit fake answer for specific drawing
7. `submitGuessForDrawing()` - Submit guess for specific drawing
8. `calculateAndSaveRoundScores()` - Calculate scores for multi-player round
9. `getRoundPrompts()` - Get prompt assignments
10. `getDrawingFakeAnswers()` - Get fake answers for drawing
11. `getDrawingGuesses()` - Get guesses for drawing

#### New Realtime Database Functions:
1. `savePlayerStroke()` - Save stroke for specific player
2. `clearPlayerDrawing()` - Clear specific player's drawing
3. `clearRoundDrawings()` - Clear all players' drawings
4. `subscribeToPlayerDrawing()` - Subscribe to specific player's drawing
5. `getPlayerDrawing()` - Get specific player's drawing
6. `setPlayerDrawing()` - Set entire drawing for player
7. `getAllPlayersDrawings()` - Get all players' drawings
8. `subscribeToAllPlayersDrawings()` - Subscribe to all drawings

#### Updated Security Rules:
- Realtime Database: Added per-player stroke paths
- Firestore: Updated round creation validation to accept both structures

---

## What Stayed the Same

### Existing Functions (Unchanged):

#### Firestore:
- ✅ `createGame()` - Still works (added `currentPhase` field)
- ✅ `addPlayerToGame()` - Still works (improved null safety)
- ✅ `joinGame()` - Still works (improved null safety)
- ✅ `leaveGame()` - Still works (improved null safety)
- ✅ `updateGamePhase()` - No changes
- ✅ `startRound()` - Still works (creates hybrid structure)
- ✅ `submitFakeAnswer()` - Still works (old structure)
- ✅ `submitGuess()` - Still works (old structure)
- ✅ `saveDrawing()` - Still works
- ✅ `updatePlayerScore()` - No changes
- ✅ `saveRoundScores()` - No changes
- ✅ All getter functions - No changes
- ✅ All subscription functions - No changes

#### Realtime Database:
- ✅ `saveStroke()` - Still works (old path)
- ✅ `clearDrawing()` - Still works
- ✅ `clearRoomDrawings()` - Still works
- ✅ `subscribeToDrawing()` - Still works (old path)
- ✅ `getDrawing()` - Still works
- ✅ `setDrawing()` - Still works

---

## Migration Path (Optional for Now)

While not required immediately, developers should plan to migrate to new functions in Phase 3+:

### Phase 3: State Management Migration

**OLD Pattern (Turn-based):**
```typescript
// gameStore.ts - OLD
startGame() {
  const drawerId = players[0].id
  const prompt = await getRandomPrompt()
  await startRound(roomCode, 1, drawerId, prompt)
}
```

**NEW Pattern (Multi-player):**
```typescript
// gameStore.ts - NEW
startGame() {
  const playerIds = players.map(p => p.id)
  const prompts = await assignPromptsToPlayers(roomCode, playerIds)
  await createMultiPlayerRound(roomCode, 1, prompts)
}
```

### Phase 4: Drawing Component Migration

**OLD Pattern (Single drawer):**
```typescript
// DrawingPhase.tsx - OLD
if (localPlayer.id === currentDrawerId) {
  // Show canvas
} else {
  // Show spectator view
}
```

**NEW Pattern (Everyone draws):**
```typescript
// DrawingPhase.tsx - NEW
const myPrompt = roundPrompts[localPlayer.id]
// Everyone sees canvas with their own prompt
```

### Phase 5: Submission Component Migration

**OLD Pattern (Submit for single drawing):**
```typescript
// SubmittingPhase.tsx - OLD
await submitFakeAnswer(roomCode, roundNumber, playerId, answer)
```

**NEW Pattern (Submit for each drawing):**
```typescript
// SubmittingPhase.tsx - NEW
for (const drawingPlayerId of otherPlayerIds) {
  await submitFakeAnswerForDrawing(
    roomCode,
    roundNumber,
    drawingPlayerId,
    localPlayer.id,
    answers[drawingPlayerId]
  )
}
```

---

## Compatibility Matrix

| Function | Phase 2 | Phase 3+ | Notes |
|----------|---------|----------|-------|
| Old Firestore functions | ✅ Works | ⚠️ Deprecated | Will be removed in Phase 6 |
| New Firestore functions | ✅ Works | ✅ Recommended | Use these going forward |
| Old Realtime DB functions | ✅ Works | ⚠️ Deprecated | Will be removed in Phase 6 |
| New Realtime DB functions | ✅ Works | ✅ Recommended | Use these going forward |
| Old security rules | ✅ Active | ✅ Active | Both paths supported |
| New security rules | ✅ Active | ✅ Active | Both paths supported |

---

## Testing Existing Functionality

To ensure backwards compatibility, test these scenarios:

### Scenario 1: Old Turn-Based Game
```typescript
// Should still work
const roomCode = await createGame(hostId, settings)
await addPlayerToGame(roomCode, player1)
await addPlayerToGame(roomCode, player2)
await startRound(roomCode, 1, player1.id, "Draw a cat")
await saveStroke(roomCode, 1, stroke)
await submitFakeAnswer(roomCode, 1, player2.id, "A dog")
await submitGuess(roomCode, 1, player2.id, 'real')
```

**Expected:** ✅ All functions execute without errors

### Scenario 2: Mixed Usage (Not Recommended, But Should Work)
```typescript
// Old game creation
const roomCode = await createGame(hostId, settings)

// New round creation
const prompts = await assignPromptsToPlayers(roomCode, playerIds)
await createMultiPlayerRound(roomCode, 1, prompts)

// Mixed drawing sync
await saveStroke(roomCode, 1, stroke) // Old path
await savePlayerStroke(roomCode, 1, playerId, stroke) // New path
```

**Expected:** ✅ Both paths work independently (data lives in different locations)

### Scenario 3: Full New Path
```typescript
// Everything uses new functions
const roomCode = await createGame(hostId, settings)
const prompts = await assignPromptsToPlayers(roomCode, playerIds)
await createMultiPlayerRound(roomCode, 1, prompts)
await savePlayerStroke(roomCode, 1, player1.id, stroke)
await submitFakeAnswerForDrawing(roomCode, 1, player2.id, player1.id, "Fake")
await submitGuessForDrawing(roomCode, 1, player2.id, player1.id, 'real_prompt')
const scores = await calculateAndSaveRoundScores(roomCode, 1)
```

**Expected:** ✅ All functions execute correctly with new data structure

---

## Rollback Plan

If issues arise, rollback is simple:

### Option 1: Continue Using Old Functions
Simply don't call the new functions. All old functionality remains intact.

### Option 2: Revert Security Rules
If new security rules cause issues:

```bash
# Revert database.rules.json
git checkout HEAD~1 database.rules.json
firebase deploy --only database

# Revert firestore.rules
git checkout HEAD~1 firestore.rules
firebase deploy --only firestore:rules
```

### Option 3: Full Code Revert
```bash
git revert <commit-hash>
```

All new functions are isolated and can be removed without affecting existing code.

---

## Deprecation Timeline

| Phase | Timeline | Action |
|-------|----------|--------|
| Phase 2 | ✅ Complete | New functions available, old functions work |
| Phase 3 | Next | State stores use new functions, old functions still work |
| Phase 4 | After Phase 3 | UI components use new functions, old functions still work |
| Phase 5 | TBD | Mark old functions as `@deprecated` |
| Phase 6 | TBD | Remove old functions (major version bump) |

**No deprecation until Phase 5** - You have plenty of time to migrate.

---

## FAQ

### Q: Do I need to update my code immediately?
**A:** No. All existing code continues to work. New functions are additive.

### Q: Can I use both old and new functions in the same game?
**A:** Technically yes, but not recommended. They write to different data structures. Choose one approach per game.

### Q: Will existing games break?
**A:** No. Existing games using old functions continue to work exactly as before.

### Q: When should I start using new functions?
**A:** After Phase 1 (type system) is complete and Phase 3 (state management) begins.

### Q: What if I find a bug in the new functions?
**A:** Report it and continue using old functions until fixed. No pressure to migrate.

### Q: Are there performance differences?
**A:** New functions may have slightly higher operation counts (nested maps), but overall performance is similar. See performance section in main summary.

### Q: What about existing data in Firestore?
**A:** Existing data remains unchanged. New data uses new structure. No migration script needed until you decide to convert.

---

## Contact

For questions or issues with Phase 2 implementation:
1. Check `/Users/bobgibilaro/dev/drawma/PHASE_2_IMPLEMENTATION_SUMMARY.md`
2. Review `/Users/bobgibilaro/dev/drawma/ARCHITECTURE_REDESIGN.md`
3. Test locally before deploying
4. Report issues with detailed reproduction steps

---

**Bottom Line:** Phase 2 is 100% backwards compatible. Take your time migrating. Old code still works. 🎉
