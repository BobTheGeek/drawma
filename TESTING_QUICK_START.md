# Drawma Testing Quick Start Guide

## Run Tests Immediately

### Unit Tests (Scoring Logic)
```bash
# Run all unit tests
npm test -- tests/unit/multi-player-scoring.test.ts --run

# Expected: ✅ 13/13 tests passing
```

### E2E Tests (Full Integration)
```bash
# Start dev server in one terminal
npm run dev

# Run E2E tests in another terminal
npm run test:e2e -- simultaneous-drawing-integration.spec.ts

# Note: Many tests are placeholders and require manual steps
```

### TypeScript Compilation
```bash
# Check for type errors
npx tsc --noEmit

# Expected: 28 pre-existing errors (none from Phases 1-4)
```

---

## Manual Testing (CRITICAL)

### Quick 3-Player Test (15 minutes)

**Setup:**
1. Open 3 browser windows:
   - Window 1: Normal browsing mode
   - Window 2: Incognito mode
   - Window 3: Incognito mode
2. Start dev server: `npm run dev`

**Test Flow:**

**1. Create & Join (2 min)**
- Window 1: Create game → Avatar → Enter lobby
- Copy room code
- Window 2: Join game → Avatar → Enter lobby
- Window 3: Join game → Avatar → Enter lobby
- ✅ Verify: All 3 players see each other, count shows "3/30"

**2. Drawing Phase (2 min)**
- Window 1: Click "Start Game"
- ✅ All windows show "Drawing" phase
- ✅ Each window has unique prompt
- All windows: Draw something on canvas
- ✅ Wait for timer or submit

**3. Submitting Phase (2 min)**
- ✅ All windows show "Submitting" phase
- ✅ Each window sees 2 drawings (not their own)
- All windows: Type fake answers for both drawings
- All windows: Click submit
- ✅ Phase advances when all submit

**4. Guessing Phase (3 min)**
- ✅ All windows show "Guessing" phase
- ✅ Each window sees 3 drawings with shuffled answers
- All windows: Guess all 3 drawings
- ✅ Progress shows 0/3 → 3/3
- ✅ Phase advances when all guess

**5. Recap Phase (2 min)**
- ✅ All windows show "Recap" phase
- ✅ Results cycle through 3 drawings (~15s each)
- ✅ Points displayed correctly
- ✅ Leaderboard shows correct order
- ✅ Round advances or goes to final

**6. Console Check (1 min)**
- Open browser console in all 3 windows
- ✅ No critical errors (some warnings OK)
- Document any red error messages

**7. Firebase Check (3 min)**
- Open Firebase Console → Firestore
- Navigate to: `/games/{YOUR_ROOM_CODE}/rounds/1`
- ✅ Check `prompts`: Should have 3 player entries
- ✅ Check `drawings`: Should have 3 player entries
- ✅ Check `fakeAnswers`: Nested structure with player IDs
- ✅ Check `guesses`: Nested structure with player IDs
- ✅ Check `scores`: Points calculated correctly

---

## Expected Results

### ✅ Success Indicators

1. **All 3 players progress through phases together**
2. **Each player sees unique prompts**
3. **Fake answers appear in guessing phase**
4. **Scores calculate correctly:**
   - Correct guess: +1000 pts
   - Drawer bonus: +1000 pts per correct guess on your drawing
   - Deception bonus: +500 pts per fooled player
5. **No critical browser console errors**
6. **Firebase data structure matches schema**

### ❌ Failure Indicators

- Players stuck in different phases
- Duplicate prompts assigned
- Missing drawings in submitting phase
- Incorrect score calculations
- Red errors in console
- Missing or malformed Firebase data

---

## Automated Test Status

| Test Suite | Status | Pass Rate |
|------------|--------|-----------|
| TypeScript Compilation | ✅ Pass | 0 new errors |
| Unit Tests (Scoring) | ✅ Pass | 13/13 (100%) |
| E2E Tests (Created) | ⚠️ Needs Execution | 6 scenarios |
| Manual Testing | ⏳ Required | See above |

---

## Common Issues & Solutions

### Issue: "Room not found" when joining
**Solution:** Double-check room code, ensure host is in lobby

### Issue: Timer doesn't advance phase
**Solution:** Wait for full timer duration or check if all players submitted

### Issue: Can't submit fake answers
**Solution:** Ensure all text fields are filled

### Issue: Guessing phase shows wrong number of drawings
**Solution:** Check browser console, may be data sync issue

### Issue: Scores seem wrong
**Solution:** Review scoring rules, check Firebase data manually

---

## Report Issues

If you find bugs during testing:

1. **Document:**
   - Steps to reproduce
   - Expected vs actual behavior
   - Screenshots/videos
   - Browser console errors

2. **Check:**
   - Is it in the "Known Issues" section of the full report?
   - Is it a pre-existing issue (not related to simultaneous drawing)?

3. **Report:**
   - Add to: `PHASE5_INTEGRATION_TEST_REPORT.md` Section 7
   - Or create GitHub issue with full details

---

## Full Documentation

For complete details, see:
- **Full Report:** `/Users/bobgibilaro/dev/drawma/PHASE5_INTEGRATION_TEST_REPORT.md`
- **Unit Tests:** `/Users/bobgibilaro/dev/drawma/tests/unit/multi-player-scoring.test.ts`
- **E2E Tests:** `/Users/bobgibilaro/dev/drawma/tests/e2e/simultaneous-drawing-integration.spec.ts`
- **Project Plan:** `/Users/bobgibilaro/dev/drawma/PROJECT_PLAN.md`

---

## Next Steps After Testing

1. ✅ Confirm all manual tests pass
2. Fix any critical bugs discovered
3. Deploy to staging environment
4. Test with real users (beta testing)
5. Deploy to production

**Estimated Time:**
- Quick manual test: **15 minutes**
- Full manual test with Firebase validation: **30 minutes**
- Bug fixing (if needed): **Varies**

---

**Good luck with testing!** 🎨🎮
