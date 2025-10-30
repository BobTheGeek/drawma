# Firebase Integration Guide - Phase 5

## Overview

This guide details the Firebase integration requirements for Spectator Mode and Reconnection Handling features.

---

## Firebase Realtime Database Rules

### Required Rules for Presence System

```json
{
  "rules": {
    "presence": {
      "$roomCode": {
        "$playerId": {
          ".read": true,
          ".write": "auth != null && ($playerId === auth.uid || data.exists())",
          ".validate": "newData.hasChildren(['state', 'lastChanged', 'playerId', 'playerName'])",
          "state": {
            ".validate": "newData.val() === 'online' || newData.val() === 'offline'"
          },
          "lastChanged": {
            ".validate": "newData.isNumber() || newData.val() === {'.sv': 'timestamp'}"
          },
          "playerId": {
            ".validate": "newData.isString()"
          },
          "playerName": {
            ".validate": "newData.isString()"
          }
        }
      }
    },
    "drawings": {
      "$roomCode": {
        ".read": true,
        ".write": "auth != null"
      }
    }
  }
}
```

---

## Firestore Security Rules

### Rules for Spectators

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // Games collection
    match /games/{roomCode} {
      // Allow anyone to read game data (for spectators)
      allow read: if true;

      // Only authenticated users can write
      allow write: if request.auth != null;

      // Players subcollection
      match /players/{playerId} {
        allow read: if true;

        // Only the player themselves or host can write
        allow write: if request.auth != null && (
          request.auth.uid == playerId ||
          get(/databases/$(database)/documents/games/$(roomCode)).data.hostId == request.auth.uid
        );
      }

      // Spectators subcollection
      match /spectators/{spectatorId} {
        allow read: if true;

        // Spectators can write their own data
        allow write: if request.auth != null && (
          request.auth.uid == spectatorId ||
          get(/databases/$(database)/documents/games/$(roomCode)).data.hostId == request.auth.uid
        );

        // Validate spectator data
        allow create: if request.resource.data.isSpectator == true;
      }

      // Rounds subcollection
      match /rounds/{roundId} {
        allow read: if true;
        allow write: if request.auth != null;
      }
    }
  }
}
```

---

## Firestore Service Updates

### Update `/src/services/firestore.ts`

Add the following functions:

```typescript
/**
 * Join game as spectator
 */
export async function joinGameAsSpectator(
  roomCode: string,
  player: Player
): Promise<void> {
  const gameRef = doc(db, 'games', roomCode)
  const spectatorRef = doc(db, 'games', roomCode, 'spectators', player.id)

  // Check if game exists
  const gameSnap = await getDoc(gameRef)
  if (!gameSnap.exists()) {
    throw new Error('Game not found')
  }

  // Add spectator
  await setDoc(spectatorRef, {
    id: player.id,
    name: player.name,
    avatar: player.avatar,
    isSpectator: true,
    connected: true,
    joinedAt: serverTimestamp(),
  })
}

/**
 * Subscribe to spectators
 */
export function subscribeToSpectators(
  roomCode: string,
  callback: (spectators: Player[]) => void
): () => void {
  const spectatorsRef = collection(db, 'games', roomCode, 'spectators')

  return onSnapshot(
    spectatorsRef,
    (snapshot) => {
      const spectators: Player[] = snapshot.docs.map((doc) => ({
        ...doc.data(),
        id: doc.id,
      } as Player))

      callback(spectators)
    },
    (error) => {
      console.error('Error subscribing to spectators:', error)
      callback([])
    }
  )
}

/**
 * Remove spectator
 */
export async function removeSpectator(
  roomCode: string,
  spectatorId: string
): Promise<void> {
  const spectatorRef = doc(db, 'games', roomCode, 'spectators', spectatorId)
  await deleteDoc(spectatorRef)
}

/**
 * Get game session for reconnection
 */
export async function getGameSession(
  roomCode: string
): Promise<GameSession | null> {
  const gameRef = doc(db, 'games', roomCode)
  const gameSnap = await getDoc(gameRef)

  if (!gameSnap.exists()) {
    return null
  }

  return gameSnap.data() as GameSession
}

/**
 * Check if player exists in game
 */
export async function playerExistsInGame(
  roomCode: string,
  playerId: string
): Promise<boolean> {
  const playerRef = doc(db, 'games', roomCode, 'players', playerId)
  const spectatorRef = doc(db, 'games', roomCode, 'spectators', playerId)

  const [playerSnap, spectatorSnap] = await Promise.all([
    getDoc(playerRef),
    getDoc(spectatorRef),
  ])

  return playerSnap.exists() || spectatorSnap.exists()
}
```

---

## Update Reconnection Service

### Modify `/src/services/reconnection.ts`

Update the `attemptReconnect` function to use Firebase:

```typescript
import { getGameSession, playerExistsInGame } from './firestore'

export async function attemptReconnect(
  roomCode: string,
  playerId: string
): Promise<ReconnectionResult> {
  try {
    // 1. Check if game session still exists
    const gameSession = await getGameSession(roomCode)
    if (!gameSession) {
      return {
        success: false,
        reason: 'Game session no longer exists',
      }
    }

    // 2. Check if player was in that session
    const playerExists = await playerExistsInGame(roomCode, playerId)
    if (!playerExists) {
      return {
        success: false,
        reason: 'Player not found in game session',
      }
    }

    // 3. Check if game has finished
    if (gameSession.status === 'finished') {
      return {
        success: false,
        reason: 'Game has already finished',
      }
    }

    // TODO: Check if player was kicked (future feature)

    // Success - player can reconnect
    return {
      success: true,
      roomCode,
      playerId,
    }
  } catch (error) {
    console.error('Error attempting reconnection:', error)
    return {
      success: false,
      reason: 'Network error during reconnection',
    }
  }
}
```

---

## Update Landing Page

### Modify `/src/features/landing/LandingPage.tsx`

Update `handleWatchGame` to properly set spectator flag:

```typescript
import { joinGameAsSpectator } from '@/services/firestore'
import { usePlayerStore } from '@/stores/playerStore'

const handleWatchGame = async () => {
  setError('')

  if (!validateRoomCode(roomCode)) {
    setError('Invalid room code. Must be 6 characters (e.g., ABC123)')
    return
  }

  setIsLoading(true)

  try {
    const formattedCode = roomCode.trim().toUpperCase()

    // Create spectator player object
    const spectatorId = `spectator_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    const spectator: Player = {
      id: spectatorId,
      name: 'Spectator', // Will be updated later if they create avatar
      avatar: '',
      color: '#000000', // No color for spectators
      score: 0,
      isSpectator: true,
      connected: true,
      isHost: false,
    }

    // Set as local player
    setLocalPlayer(spectator)

    // Join game as spectator
    await joinGameAsSpectator(formattedCode, spectator)

    // Join game room
    await joinGame(formattedCode)

    // Navigate to spectator view
    onGameReady()
  } catch (err: any) {
    console.error('Failed to watch game:', err)

    if (err.message?.includes('not found')) {
      setError('Room not found. Check your code and try again.')
    } else {
      setError('Failed to join game. Please try again.')
    }
  } finally {
    setIsLoading(false)
  }
}
```

---

## Update App.tsx

### Add Spectator Subscription

```typescript
import { subscribeToSpectators } from '@/services/firestore'

function App() {
  // ... existing code ...

  /**
   * Subscribe to spectators
   */
  useEffect(() => {
    if (!roomCode) return

    const unsubscribe = subscribeToSpectators(roomCode, (spectators) => {
      // Update spectators in player store
      spectators.forEach((spectator) => {
        addSpectator(spectator)
      })
    })

    return unsubscribe
  }, [roomCode])

  // ... rest of code ...
}
```

---

## Firebase Cloud Functions (Optional)

### Auto-cleanup Disconnected Players

Create a Cloud Function to clean up presence data:

```typescript
import * as functions from 'firebase-functions'
import * as admin from 'firebase-admin'

/**
 * Clean up presence data for players who have been offline for 24 hours
 */
export const cleanupPresence = functions.pubsub
  .schedule('every 1 hours')
  .onRun(async (context) => {
    const db = admin.database()
    const now = Date.now()
    const dayAgo = now - 24 * 60 * 60 * 1000

    const presenceRef = db.ref('presence')
    const snapshot = await presenceRef.once('value')

    const updates: { [key: string]: null } = {}

    snapshot.forEach((roomSnapshot) => {
      roomSnapshot.forEach((playerSnapshot) => {
        const presence = playerSnapshot.val()

        if (
          presence.state === 'offline' &&
          presence.lastChanged < dayAgo
        ) {
          updates[`${roomSnapshot.key}/${playerSnapshot.key}`] = null
        }
      })
    })

    if (Object.keys(updates).length > 0) {
      await presenceRef.update(updates)
      console.log(`Cleaned up ${Object.keys(updates).length} old presence records`)
    }

    return null
  })

/**
 * Transfer host when host disconnects
 */
export const transferHostOnDisconnect = functions.database
  .ref('presence/{roomCode}/{playerId}')
  .onUpdate(async (change, context) => {
    const { roomCode, playerId } = context.params
    const before = change.before.val()
    const after = change.after.val()

    // Check if player went offline
    if (before.state === 'online' && after.state === 'offline') {
      const firestore = admin.firestore()
      const gameRef = firestore.collection('games').doc(roomCode)
      const gameDoc = await gameRef.get()

      if (!gameDoc.exists) return null

      const gameData = gameDoc.data()

      // Check if this was the host
      if (gameData?.hostId === playerId) {
        // Get all players
        const playersSnapshot = await gameRef.collection('players').get()
        const players = playersSnapshot.docs
          .map((doc) => doc.data())
          .filter((p) => p.connected && !p.isSpectator)

        if (players.length > 0) {
          // Transfer host to first connected player
          const newHostId = players[0].id

          await gameRef.update({
            hostId: newHostId,
          })

          await gameRef.collection('players').doc(newHostId).update({
            isHost: true,
          })

          console.log(`Transferred host from ${playerId} to ${newHostId} in room ${roomCode}`)
        }
      }
    }

    return null
  })
```

---

## Environment Setup

### Firebase Config

Ensure your `.env` file has:

```env
VITE_FIREBASE_API_KEY=your-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-auth-domain
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-storage-bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
VITE_FIREBASE_APP_ID=your-app-id
VITE_FIREBASE_DATABASE_URL=your-database-url
```

### Enable Required Services

1. **Firebase Authentication:**
   - Enable Anonymous Authentication
   - Enable Email/Password (for future named accounts)

2. **Firebase Realtime Database:**
   - Create database instance
   - Deploy presence rules

3. **Cloud Firestore:**
   - Create database
   - Deploy security rules

4. **Cloud Functions (Optional):**
   - Deploy cleanup functions
   - Schedule with Cloud Scheduler

---

## Testing Checklist

### Firebase Integration Tests

- [ ] Spectator can join game
- [ ] Spectator appears in `/games/{roomCode}/spectators`
- [ ] Spectator subscription updates in real-time
- [ ] Presence updates when player disconnects
- [ ] Presence updates when player reconnects
- [ ] Session validation works on reconnect
- [ ] Room not found handled correctly
- [ ] Player not found handled correctly
- [ ] Game finished handled correctly
- [ ] Security rules prevent spectator writes to game state
- [ ] Security rules allow spectator reads
- [ ] Cloud Functions clean up old presence (if deployed)
- [ ] Host transfer works (if deployed)

---

## Deployment Steps

### 1. Deploy Realtime Database Rules

```bash
firebase deploy --only database
```

### 2. Deploy Firestore Rules

```bash
firebase deploy --only firestore:rules
```

### 3. Deploy Cloud Functions (Optional)

```bash
firebase deploy --only functions
```

### 4. Test in Production

1. Create a game
2. Join as spectator from different device
3. Disconnect one player
4. Reconnect the player
5. Verify all toasts appear
6. Verify presence updates correctly

---

## Monitoring

### Firebase Console Metrics

Monitor these metrics:

1. **Realtime Database:**
   - Concurrent connections
   - Data egress (should be minimal)
   - Presence path size

2. **Firestore:**
   - Document reads (spectators increase this)
   - Document writes
   - Collection sizes

3. **Cloud Functions (if deployed):**
   - Execution count
   - Execution time
   - Error rate

### Expected Metrics (30 players + 10 spectators)

- **Presence updates:** ~40 per second during active gameplay
- **Firestore reads:** ~400 per game session (spectators)
- **Firestore writes:** ~100 per game session
- **Storage:** ~5KB per player, ~2KB per spectator

---

## Cost Optimization

### Firebase Free Tier Limits

- **Realtime Database:** 1GB storage, 10GB/month download
- **Firestore:** 50K reads, 20K writes, 20K deletes per day
- **Cloud Functions:** 2M invocations/month

### Optimization Tips

1. **Batch presence updates** (already implemented)
2. **Use Realtime DB for presence** (not Firestore) ✓
3. **Limit spectator count** (optional) if hitting limits
4. **Cache game state** in localStorage
5. **Debounce drawing strokes** to reduce writes

---

## Security Considerations

### Prevent Abuse

1. **Rate Limiting:**
   - Limit reconnection attempts to 5 per minute
   - Limit spectator joins to 10 per minute per IP

2. **Validation:**
   - Validate room codes server-side
   - Verify player IDs match auth UIDs
   - Check spectator flag cannot be changed to player mid-game

3. **Spam Prevention:**
   - Block spectators from sending too many emoji reactions
   - Limit spectator name changes

### Security Rules Validation

Test these scenarios:

- [ ] Spectator cannot write to `/games/{roomCode}/players`
- [ ] Spectator cannot write to `/games/{roomCode}/rounds`
- [ ] Spectator cannot update game settings
- [ ] Spectator cannot start game
- [ ] Player cannot change their `isSpectator` flag
- [ ] Unauthenticated users cannot write presence

---

## Troubleshooting

### Common Issues

**Issue:** Presence not updating
**Solution:** Check Firebase Realtime Database rules, verify `.info/connected` path is accessible

**Issue:** Spectators not appearing in lobby
**Solution:** Verify Firestore subscription to spectators collection, check security rules

**Issue:** Reconnection failing
**Solution:** Check localStorage for session data, verify `getGameSession()` returns data

**Issue:** Toast notifications not showing
**Solution:** Verify ToastProvider wraps App in main.tsx, check console for errors

**Issue:** Cross-tab sync not working
**Solution:** Check if BroadcastChannel is supported in browser, verify channel name matches

---

## Summary

This integration guide provides all necessary Firebase configurations for Phase 5 features. Follow the deployment steps carefully and test each feature thoroughly before production release.

**Key Integration Points:**
- Realtime Database for presence tracking
- Firestore for spectator data
- Security rules for read/write access
- Cloud Functions for cleanup (optional)
- Proper error handling and validation

Once integrated, the system will support unlimited spectators and seamless reconnection handling with minimal Firebase costs.

---

**End of Firebase Integration Guide**
