# Firebase Backend Setup Guide

This guide walks you through setting up the complete Firebase backend for Drawma.

## Table of Contents

1. [Firebase Project Creation](#firebase-project-creation)
2. [Environment Configuration](#environment-configuration)
3. [Security Rules Deployment](#security-rules-deployment)
4. [Database Seeding](#database-seeding)
5. [Service Architecture](#service-architecture)
6. [Testing](#testing)

---

## Firebase Project Creation

### Step 1: Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click **"Add project"**
3. Enter project name: `drawma` (or your preferred name)
4. Disable Google Analytics (optional for this project)
5. Click **"Create project"**

### Step 2: Enable Authentication

1. In Firebase Console, navigate to **Authentication**
2. Click **"Get started"**
3. Go to **"Sign-in method"** tab
4. Enable **"Anonymous"** authentication
5. Click **"Save"**

### Step 3: Create Firestore Database

1. Navigate to **Firestore Database**
2. Click **"Create database"**
3. Choose **"Start in production mode"** (we'll deploy rules later)
4. Select a database location (choose closest to your users)
5. Click **"Enable"**

### Step 4: Create Realtime Database

1. Navigate to **Realtime Database**
2. Click **"Create Database"**
3. Choose a database location (same as Firestore)
4. Start in **"locked mode"** (we'll deploy rules later)
5. Click **"Enable"**

### Step 5: Register Web App

1. In Project Overview, click the **web icon** (`</>`)
2. Register app nickname: `drawma-web`
3. **Do not** enable Firebase Hosting (we'll use Vite/Vercel)
4. Click **"Register app"**
5. Copy the Firebase configuration object (you'll need this next)

---

## Environment Configuration

### Step 1: Create Environment File

1. Copy the example file:
   ```bash
   cp .env.example .env
   ```

2. Open `.env` and fill in your Firebase configuration values from Step 5 above:

   ```env
   VITE_FIREBASE_API_KEY=your-api-key-here
   VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
   VITE_FIREBASE_DATABASE_URL=https://your-project-default-rtdb.firebaseio.com
   VITE_FIREBASE_PROJECT_ID=your-project-id
   VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
   VITE_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
   VITE_FIREBASE_APP_ID=your-app-id
   ```

3. **Important:** Never commit `.env` to version control (already in `.gitignore`)

### Step 2: Install Dependencies

```bash
npm install
```

This will install:
- `firebase` v11.0.2 - Firebase SDK
- `dotenv` - Environment variable loading
- `tsx` - TypeScript execution for scripts

---

## Security Rules Deployment

### Deploy Firestore Rules

1. Install Firebase CLI (if not already installed):
   ```bash
   npm install -g firebase-tools
   ```

2. Login to Firebase:
   ```bash
   firebase login
   ```

3. Initialize Firebase in your project:
   ```bash
   firebase init
   ```
   - Select **Firestore** and **Realtime Database**
   - Choose **"Use an existing project"**
   - Select your Firebase project
   - For Firestore rules, use existing file: `firestore.rules`
   - For Firestore indexes, keep default: `firestore.indexes.json`
   - For Realtime Database rules, use existing file: `database.rules.json`

4. Deploy the rules:
   ```bash
   firebase deploy --only firestore:rules,database
   ```

### Firestore Rules Overview

The `firestore.rules` file implements:

- **Authentication:** All operations require authenticated users (anonymous auth)
- **Player Limit:** Maximum 30 players per game enforced
- **Host Permissions:** Only host can modify game settings
- **Player Data:** Players can only update their own data
- **Score Integrity:** Scores can only be incremented (prevents cheating)
- **Prompts:** Read-only for all users (seeded via script)

### Realtime Database Rules Overview

The `database.rules.json` file implements:

- **Authentication:** All read/write operations require authentication
- **Drawing Strokes:** All authenticated players can read/write strokes for real-time sync

---

## Database Seeding

### Seed Drawing Prompts

The database needs to be populated with drawing prompts before games can be played.

1. Run the seed script:
   ```bash
   npm run seed
   ```

2. Expected output:
   ```
   Starting to seed prompts...

   Seeding easy prompts (50 items)...
   ✓ Completed easy prompts

   Seeding medium prompts (50 items)...
   ✓ Completed medium prompts

   Seeding hard prompts (50 items)...
   ✓ Completed hard prompts

   ✓ Successfully seeded 150 prompts!
   ✓ Seeding complete!
   ```

3. Verify in Firebase Console:
   - Navigate to **Firestore Database**
   - You should see a `prompts` collection with 150 documents
   - Each prompt has: `text`, `category` (easy/medium/hard)

**Note:** You can run the seed script multiple times; it will overwrite existing prompts with the same IDs.

---

## Service Architecture

### File Structure

```
src/
├── lib/
│   └── firebase.ts           # Firebase initialization & exports
├── services/
│   ├── auth.ts              # Anonymous authentication
│   ├── firestore.ts         # Game state management
│   ├── realtime.ts          # Live drawing sync
│   └── prompts.ts           # Prompt fetching
└── types/
    └── index.ts             # TypeScript interfaces

scripts/
└── seed-prompts.ts          # Database seeding script

firestore.rules              # Firestore security rules
database.rules.json          # Realtime DB security rules
```

### Service Descriptions

#### **`lib/firebase.ts`**
- Initializes Firebase app with environment variables
- Exports instances: `db` (Firestore), `realtimeDb`, `auth`
- Validates required configuration on startup

#### **`services/auth.ts`**
- `signInAnonymously()` - Creates anonymous user session
- `getCurrentUser()` - Returns current user or null
- `onAuthStateChanged()` - Subscribes to auth state changes
- `ensureAuthenticated()` - Gets or creates authenticated user

#### **`services/firestore.ts`**
- **Game Management:**
  - `createGame()` - Creates game with unique 6-char room code
  - `joinGame()` - Adds player to game (validates capacity)
  - `leaveGame()` - Removes player and reassigns host if needed
  - `deleteGame()` - Cleans up game and subcollections

- **Round Management:**
  - `startRound()` - Initializes new round with drawer and prompt
  - `submitFakeAnswer()` - Saves player's fake answer
  - `submitGuess()` - Records player's guess
  - `saveRoundScores()` - Batch updates scores

- **Real-time Subscriptions:**
  - `subscribeToGame()` - Live game session updates
  - `subscribeToPlayers()` - Live player list updates
  - `subscribeToRound()` - Live round data updates

#### **`services/realtime.ts`**
- `saveStroke()` - Adds drawing stroke to Realtime DB
- `clearDrawing()` - Clears strokes for a round
- `subscribeToDrawing()` - Real-time stroke updates
- `getDrawing()` - One-time fetch of strokes
- `setDrawing()` - Replaces entire drawing (for replay)

#### **`services/prompts.ts`**
- `getRandomPrompt()` - Fetches unused prompt (optional category filter)
- `getPrompt()` - Gets specific prompt by ID
- `getRandomPrompts()` - Batch fetch multiple prompts
- `getAllPrompts()` - Fetch all prompts (admin/debug)
- `getPromptCount()` - Count available prompts

---

## Testing

### Manual Testing Checklist

#### 1. Authentication
```typescript
import { signInAnonymously, getCurrentUser } from './services/auth'

// Test anonymous sign-in
const user = await signInAnonymously()
console.log('User ID:', user.uid)

// Test getting current user
const currentUser = getCurrentUser()
console.log('Current user:', currentUser?.uid)
```

#### 2. Game Creation & Join
```typescript
import { createGame, joinGame, getGame } from './services/firestore'

// Test game creation
const roomCode = await createGame('user123', {
  rounds: 5,
  drawTime: 90,
  guessTime: 45
})
console.log('Room code:', roomCode) // e.g., "AB3XY9"

// Test joining game
await joinGame(roomCode, {
  id: 'user456',
  name: 'Player 2',
  color: '#FF5733',
  avatar: 'base64...',
  score: 0,
  isSpectator: false,
  connected: true,
  isHost: false
})

// Test fetching game
const game = await getGame(roomCode)
console.log('Player count:', game?.playerOrder.length)
```

#### 3. Drawing Strokes
```typescript
import { saveStroke, subscribeToDrawing } from './services/realtime'

// Subscribe to drawing updates
const unsubscribe = subscribeToDrawing('AB3XY9', 1, (strokes) => {
  console.log('Stroke count:', strokes.length)
})

// Save a stroke
await saveStroke('AB3XY9', 1, {
  points: [{ x: 10, y: 20 }, { x: 30, y: 40 }],
  color: '#000000',
  size: 5
})

// Cleanup
unsubscribe()
```

#### 4. Prompts
```typescript
import { getRandomPrompt } from './services/prompts'

// Get a random prompt
const prompt = await getRandomPrompt([], 'easy')
console.log('Prompt:', prompt.text)
```

### Security Rules Testing

Test security rules using Firebase Emulator Suite:

1. Install emulators:
   ```bash
   firebase init emulators
   ```

2. Select Firestore and Realtime Database emulators

3. Start emulators:
   ```bash
   firebase emulators:start
   ```

4. Access Emulator UI at `http://localhost:4000`

---

## Common Issues & Solutions

### Issue: "Firebase configuration missing"
- **Solution:** Ensure all `VITE_FIREBASE_*` variables are set in `.env`

### Issue: "Permission denied" errors in Firestore
- **Solution:** Deploy security rules with `firebase deploy --only firestore:rules`

### Issue: "No prompts available"
- **Solution:** Run `npm run seed` to populate the prompts collection

### Issue: "Room code already exists" (rare)
- **Solution:** The `createGame()` function retries up to 10 times; if persistent, check for unusual data in Firestore

### Issue: Auth state not persisting
- **Solution:** Anonymous auth persists in browser storage; clear if testing multiple users

---

## Production Deployment

### Environment Variables

When deploying to production (Vercel, Netlify, etc.):

1. Set all `VITE_FIREBASE_*` environment variables in your hosting platform
2. Use a **separate Firebase project** for production
3. Deploy security rules to production project
4. Run seed script against production database

### Security Considerations

- **Anonymous Auth:** Users are temporary; consider adding username persistence
- **Rate Limiting:** Implement Cloud Functions for write operations if abuse occurs
- **Monitoring:** Enable Firebase Analytics and set up alerts for unusual activity
- **Backups:** Enable Firestore automatic backups in Firebase Console

---

## Next Steps

After completing this setup:

1. ✅ Firebase services are initialized
2. ✅ Authentication is configured
3. ✅ Security rules are deployed
4. ✅ Database is seeded with prompts

You're ready to integrate these services with your Zustand stores and React components!

### Integration Example

```typescript
// In your Zustand store
import { createGame, subscribeToGame } from './services/firestore'
import { ensureAuthenticated } from './services/auth'

const useGameStore = create((set) => ({
  roomCode: null,

  createNewGame: async (settings) => {
    const user = await ensureAuthenticated()
    const roomCode = await createGame(user.uid, settings)

    // Subscribe to game updates
    subscribeToGame(roomCode, (game) => {
      set({ game })
    })

    set({ roomCode })
  }
}))
```

---

## Support

For Firebase-specific issues:
- [Firebase Documentation](https://firebase.google.com/docs)
- [Firebase Support](https://firebase.google.com/support)

For Drawma-specific issues:
- Check the main project README
- Review service JSDoc comments in source files
