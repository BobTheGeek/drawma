# Multiplayer Sync - Manual Test Checklist

**Quick reference guide for manual testing of multiplayer synchronization fixes**

---

## Setup (5 minutes)

- [ ] Dev server is running (`npm run dev`)
- [ ] Open Browser Window 1 (normal mode) at `http://localhost:5173`
- [ ] Open Browser Window 2 (incognito mode) at `http://localhost:5173`
- [ ] Optional: Open Browser Window 3 (different browser) at `http://localhost:5173`

---

## Test 1: Color Uniqueness (5 minutes)

### Window 1
- [ ] Click "Create New Game"
- [ ] Enter name: "Player1"
- [ ] Draw simple avatar (3-5 clicks on canvas)
- [ ] Note the color shown in "Your Color" section: __________
- [ ] Click "Ready to Play"
- [ ] Copy room code: __________

### Window 2
- [ ] Paste room code and click "Join Game"
- [ ] Enter name: "Player2"
- [ ] Draw simple avatar
- [ ] Note the color shown in "Your Color" section: __________
- [ ] Click "Ready to Play"

### Verification
- [ ] ✅ Player1 color ≠ Player2 color
- [ ] ✅ Both windows show "2 of 30 Players"
- [ ] ✅ Player1 sees Player2 with Player2's color
- [ ] ✅ Player2 sees Player1 with Player1's color
- [ ] ✅ No console errors

**Result**: PASS ☐  /  FAIL ☐
**Notes**: _______________________________________________

---

## Test 2: Player Count Real-Time Updates (5 minutes)

### Using same game from Test 1

**Window 1 Initial State**:
- [ ] Shows "1 of 30 Players" immediately after avatar creation
- [ ] Updates to "2 of 30 Players" within 2 seconds of Player2 joining

**Window 2 Initial State**:
- [ ] Shows "2 of 30 Players" immediately upon entering lobby

### Add Window 3
- [ ] Join with same room code
- [ ] Create avatar as "Player3"
- [ ] All three windows update to "3 of 30 Players" within 2 seconds

### Verification
- [ ] ✅ Count updates are synchronized across all windows
- [ ] ✅ No delays > 2 seconds
- [ ] ✅ Count is accurate (matches actual player count)

**Result**: PASS ☐  /  FAIL ☐
**Notes**: _______________________________________________

---

## Test 3: Room Creator Immediate Count (3 minutes)

### Fresh start (close all windows, restart)

**Window 1**:
- [ ] Click "Create New Game"
- [ ] Enter name: "Host"
- [ ] Draw avatar
- [ ] Click "Ready to Play"

### Verification (check immediately upon entering lobby)
- [ ] ✅ Shows "1 of 30 Players" **immediately** (no loading delay)
- [ ] ✅ "Host" appears in player list
- [ ] ✅ "Host" has a "Host" badge visible
- [ ] ✅ No errors in console

**Result**: PASS ☐  /  FAIL ☐
**Time to show count**: ________ seconds
**Notes**: _______________________________________________

---

## Test 4: Rapid Simultaneous Joins (EDGE CASE) (5 minutes)

### Setup
**Window 1**: Create game, get room code: __________

**Windows 2, 3, 4**: All on "Enter Room Code" screen (DO NOT join yet)

### Rapid Join Sequence
**Simultaneously** (within 1 second):
1. Enter room code in all 3 windows
2. Click "Join Game" on all 3 windows as fast as possible
3. Quickly complete avatar creation for all:
   - Player2
   - Player3
   - Player4

### Verification
- [ ] ✅ Final count shows "4 of 30" in all windows
- [ ] ✅ All 4 players have **unique** colors (no duplicates)
- [ ] ✅ All 4 players visible in all windows
- [ ] ✅ No JavaScript errors in console
- [ ] ✅ No Firebase errors in console

**Result**: PASS ☐  /  FAIL ☐
**Colors**:
- Player1: __________
- Player2: __________
- Player3: __________
- Player4: __________

**Notes**: _______________________________________________

---

## Firebase Data Verification (Optional - 5 minutes)

### Firebase Console Check
1. Go to Firebase Console → Firestore
2. Navigate to: `games/{your-room-code}/players`

**Verify**:
- [ ] Each player document has unique `id`
- [ ] Each player has unique `color` field
- [ ] All have `connected: true`
- [ ] All have `joinedAt` timestamp

3. Check: `games/{your-room-code}`

**Verify**:
- [ ] `playerOrder` array length matches player count
- [ ] `hostId` matches first player's ID

---

## Browser Console Check

### During all tests, monitor for these errors:

**Should NOT see**:
- ❌ `getUsedColors` failures
- ❌ `addPlayerToGame` failures
- ❌ `useGameSync` subscription errors
- ❌ Any uncaught exceptions

**OK to see** (known issue, doesn't affect tests):
- ⚠️ `permission_denied at /presence/` (Realtime DB rules need update)

---

## Summary

| Test | Status | Notes |
|------|--------|-------|
| Color Uniqueness | ☐ PASS / ☐ FAIL | |
| Player Count Updates | ☐ PASS / ☐ FAIL | |
| Creator Immediate Count | ☐ PASS / ☐ FAIL | |
| Rapid Simultaneous Joins | ☐ PASS / ☐ FAIL | |

**Overall Result**: ☐ ALL PASS / ☐ FAILURES DETECTED

**Tested By**: _______________
**Date**: _______________
**Total Time**: ________ minutes

---

## If Any Tests Fail

1. **Take screenshots** of the failure state
2. **Copy console errors** (if any)
3. **Document**:
   - Which test failed
   - Expected behavior
   - Actual behavior
   - Steps to reproduce
4. **Check**: `/Users/bobgibilaro/dev/drawma/MULTIPLAYER_SYNC_TEST_REPORT.md` for detailed debugging info

---

## Quick Fixes for Common Issues

**Colors are duplicated**:
- Check: `/src/services/firestore.ts` - `getUsedColors` function
- Check: `/src/stores/playerStore.ts` - `assignPlayerColor` function

**Count not updating**:
- Check: `/src/hooks/useGameSync.ts` - Firebase listeners
- Check: Browser DevTools → Network → WS (WebSocket should be connected)

**Creator not counted**:
- Check: `/src/features/avatar/AvatarCreation.tsx` - `handleReady` function
- Verify: Firebase write happens before navigation

---

**For detailed architecture analysis, see**: `MULTIPLAYER_SYNC_TEST_REPORT.md`
