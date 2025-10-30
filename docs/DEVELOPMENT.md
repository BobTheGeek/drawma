# Development Setup Guide

**Last Updated:** October 27, 2025

This guide will help you set up Drawma for local development, understand the project architecture, and start contributing.

## Table of Contents

- [Prerequisites](#prerequisites)
- [First-Time Setup](#first-time-setup)
- [Project Architecture](#project-architecture)
- [Development Workflow](#development-workflow)
- [Available Commands](#available-commands)
- [Key Concepts](#key-concepts)
- [Adding Features](#adding-features)
- [Debugging Tips](#debugging-tips)
- [Performance Optimization](#performance-optimization)
- [Common Issues](#common-issues)

## Prerequisites

### Required Software

- **Node.js** 18.x or higher
  - Download: [nodejs.org](https://nodejs.org/)
  - Verify: `node --version`

- **npm** (comes with Node.js)
  - Verify: `npm --version`

- **Git**
  - Download: [git-scm.com](https://git-scm.com/)
  - Verify: `git --version`

- **Firebase Account** (free tier is sufficient)
  - Sign up: [firebase.google.com](https://firebase.google.com/)

### Recommended Tools

- **VS Code** with extensions:
  - ESLint
  - Prettier
  - Tailwind CSS IntelliSense
  - ES7+ React/Redux/React-Native snippets

- **Browser DevTools**
  - Chrome DevTools or Firefox Developer Tools
  - React Developer Tools extension

## First-Time Setup

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/drawma.git
cd drawma
```

### 2. Install Dependencies

```bash
npm install
```

This will install all required packages including:
- React, TypeScript, Vite
- Firebase SDK
- Zustand (state management)
- Tailwind CSS, shadcn/ui
- Testing libraries (Vitest, Playwright)

### 3. Firebase Configuration

#### Create a Firebase Project

Follow the comprehensive guide in [FIREBASE_SETUP.md](/FIREBASE_SETUP.md), or quick steps:

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add Project"
3. Follow the setup wizard
4. Enable:
   - **Authentication** → Anonymous provider
   - **Firestore Database**
   - **Realtime Database**

#### Set Up Environment Variables

```bash
# Copy the example file
cp .env.example .env

# Edit .env with your Firebase credentials
```

Your `.env` should look like:

```bash
VITE_FIREBASE_API_KEY=your-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-app.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-app.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abc123
VITE_FIREBASE_DATABASE_URL=https://your-app-default-rtdb.firebaseio.com
```

**Important:** Never commit your `.env` file! It's in `.gitignore`.

#### Deploy Security Rules

```bash
# Install Firebase CLI (if not already installed)
npm install -g firebase-tools

# Login to Firebase
firebase login

# Initialize Firebase (select Firestore and Realtime Database)
firebase init

# Deploy security rules
firebase deploy --only firestore:rules,database
```

### 4. Seed the Database

Populate your Firebase database with drawing prompts:

```bash
npm run seed
```

This adds 200+ prompts across easy, medium, and hard difficulty levels.

### 5. Run Development Server

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### 6. Verify Setup

You should see:
- Landing page loads
- Can create a game (generates room code)
- Can draw an avatar
- Can enter the lobby

If something doesn't work, check [Common Issues](#common-issues).

## Project Architecture

### High-Level Overview

Drawma uses a **client-heavy** architecture with Firebase as the backend:

```
┌─────────────────────────────────────────────────────────────┐
│                        React Frontend                        │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   Features   │  │  Components  │  │    Hooks     │      │
│  │ (Screens)    │  │  (UI Parts)  │  │  (Logic)     │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│         │                 │                  │              │
│         └─────────────────┴──────────────────┘              │
│                          │                                  │
│                  ┌───────▼────────┐                         │
│                  │ Zustand Stores │                         │
│                  │ (State Mgmt)   │                         │
│                  └───────┬────────┘                         │
│                          │                                  │
│                  ┌───────▼────────┐                         │
│                  │    Services    │                         │
│                  │ (Firebase API) │                         │
│                  └───────┬────────┘                         │
└──────────────────────────┼──────────────────────────────────┘
                           │
              ┌────────────▼────────────┐
              │   Firebase Backend      │
              │  ┌──────────────────┐   │
              │  │ Firestore (Data) │   │
              │  ├──────────────────┤   │
              │  │ Realtime DB      │   │
              │  │ (Drawing Sync)   │   │
              │  ├──────────────────┤   │
              │  │ Auth (Anonymous) │   │
              │  └──────────────────┘   │
              └─────────────────────────┘
```

### Directory Structure Explained

```
src/
├── components/          # Reusable UI components
│   ├── ui/             # shadcn/ui base components (Button, Card, etc.)
│   ├── game/           # Game-specific components (Timer, PlayerList, etc.)
│   └── common/         # Shared components (LoadingSpinner, etc.)
│
├── features/           # Feature modules (each screen/major feature)
│   ├── landing/        # Landing page (create/join game)
│   ├── avatar/         # Avatar creation screen
│   ├── lobby/          # Waiting room before game starts
│   ├── gameplay/       # Core game phases
│   │   ├── DrawingPhase.tsx
│   │   ├── SubmittingPhase.tsx
│   │   ├── GuessingPhase.tsx
│   │   ├── RecapPhase.tsx
│   │   └── FinalResults.tsx
│   ├── spectator/      # Spectator view
│   └── draw/           # Drawing canvas components
│
├── stores/             # Zustand state management
│   ├── gameStore.ts    # Game state, phase, settings
│   ├── playerStore.ts  # Players, scores, presence
│   ├── drawingStore.ts # Canvas state, strokes
│   └── submissionStore.ts # Answers, guesses
│
├── services/           # Firebase service layer
│   ├── auth.ts         # Authentication
│   ├── firestore.ts    # Firestore operations
│   ├── realtime.ts     # Realtime Database (drawings)
│   ├── prompts.ts      # Prompt fetching
│   ├── presence.ts     # Connection tracking
│   └── reconnection.ts # Session persistence
│
├── lib/                # Utilities and helpers
│   ├── utils.ts        # Room codes, colors, formatting
│   ├── gameLogic.ts    # Game rules, scoring calculations
│   ├── sounds.ts       # Sound effects system
│   ├── animations.ts   # Animation configurations
│   └── prompts.ts      # Prompt selection logic
│
├── types/              # TypeScript type definitions
│   └── index.ts        # Shared types (Player, GameSession, etc.)
│
├── hooks/              # Custom React hooks
│   └── useConnectionNotifications.ts
│
├── data/               # Static data
│   └── prompts.json    # Prompt database
│
└── App.tsx             # Main app component (routing)
```

### Data Flow

**Example: Player Joins Game**

1. **User Action** → Button click in `LandingPage.tsx`
2. **Store Action** → `gameStore.joinGame(roomCode)`
3. **Service Call** → `firestoreService.joinGame(roomCode, playerData)`
4. **Firebase Write** → Create player document in Firestore
5. **Firebase Listener** → Detects new player
6. **Store Update** → `gameStore.setPlayers(newPlayerList)`
7. **React Re-render** → Components show updated player list

## Development Workflow

### Typical Development Cycle

1. **Create/Switch Branch**
   ```bash
   git checkout -b feature/my-new-feature
   ```

2. **Make Changes**
   - Edit files in `src/`
   - Vite hot-reloads automatically

3. **Test Locally**
   ```bash
   npm test           # Unit tests
   npm run test:e2e   # E2E tests (if needed)
   ```

4. **Lint Code**
   ```bash
   npm run lint
   ```

5. **Commit Changes**
   ```bash
   git add .
   git commit -m "Add new feature"
   ```

6. **Push and Open PR**
   ```bash
   git push origin feature/my-new-feature
   ```

### Code Style

We use ESLint and Prettier for consistent code style:

- **Auto-format on save** (if using VS Code with Prettier extension)
- **Run linter:** `npm run lint`
- **Fix auto-fixable issues:** `npx eslint . --fix`

## Available Commands

### Development

```bash
npm run dev              # Start dev server (http://localhost:5173)
npm run build            # Build for production
npm run preview          # Preview production build locally
```

### Testing

```bash
npm test                 # Run unit tests (watch mode)
npm test -- --run        # Run unit tests once
npm test -- --coverage   # Run with coverage report
npm run test:e2e         # Run E2E tests
```

See [TESTING.md](/docs/TESTING.md) for comprehensive testing guide.

### Database

```bash
npm run seed             # Seed prompts to Firebase
npm run validate-prompts # Validate prompt JSON data
```

### Code Quality

```bash
npm run lint             # Check for linting errors
```

### Firebase (requires Firebase CLI)

```bash
firebase login                          # Login to Firebase
firebase deploy --only hosting          # Deploy to Firebase Hosting
firebase deploy --only firestore:rules  # Deploy Firestore rules
firebase deploy --only database         # Deploy Realtime DB rules
```

## Key Concepts

### State Management (Zustand)

Drawma uses Zustand for simple, performant state management.

**Example: Using a Store**

```typescript
import { useGameStore } from '@/stores/gameStore'

function MyComponent() {
  // Select specific state
  const roomCode = useGameStore((state) => state.roomCode)
  const phase = useGameStore((state) => state.phase)

  // Select actions
  const startGame = useGameStore((state) => state.startGame)

  return (
    <div>
      <p>Room: {roomCode}</p>
      <p>Phase: {phase}</p>
      <button onClick={startGame}>Start</button>
    </div>
  )
}
```

**Stores Overview:**

- **gameStore** - Room code, phase, round number, settings
- **playerStore** - Player list, local player, scores
- **drawingStore** - Canvas state, strokes, undo/clear
- **submissionStore** - Fake answers, guesses

See [API.md](/docs/API.md) for complete store documentation.

### Firebase Services

Firebase operations are abstracted into service functions.

**Example: Creating a Game**

```typescript
import { createGame } from '@/services/firestore'

async function handleCreateGame() {
  const userId = 'user123'
  const settings = {
    rounds: 5,
    drawTime: 90,
    guessTime: 45
  }

  const roomCode = await createGame(userId, settings)
  console.log('Room code:', roomCode) // e.g., "AB3XY9"
}
```

**Services Overview:**

- **auth.ts** - Anonymous authentication
- **firestore.ts** - Game sessions, players, rounds
- **realtime.ts** - Drawing strokes (real-time sync)
- **prompts.ts** - Fetch random prompts
- **presence.ts** - Track online/offline status
- **reconnection.ts** - Save/restore sessions

### Animations

Drawma uses Framer Motion for smooth animations.

**Pre-configured Springs:**

```typescript
import { springs, slideUp, fadeIn } from '@/lib/animations'

<motion.div
  initial="hidden"
  animate="visible"
  variants={slideUp}
  transition={springs.bouncy}
>
  Content
</motion.div>
```

Available springs: `bouncy`, `smooth`, `snappy`, `gentle`

See [animations.ts](/src/lib/animations.ts) for all variants.

### Sound Effects

Centralized sound system with mute toggle:

```typescript
import { playSoundEffect, toggleMute } from '@/lib/sounds'

// Play a sound
playSoundEffect('submit')

// Toggle mute
toggleMute()
```

Available sounds: `timerWarning`, `submit`, `correctAnswer`, `reveal`, `pointsAwarded`, `transition`, `winner`

## Adding Features

### Adding a New Component

1. **Create the component file:**
   ```bash
   # UI component
   src/components/ui/MyComponent.tsx

   # Game component
   src/components/game/MyComponent.tsx
   ```

2. **Write the component:**
   ```typescript
   import { Card } from '@/components/ui/card'

   interface MyComponentProps {
     title: string
   }

   export function MyComponent({ title }: MyComponentProps) {
     return (
       <Card>
         <h2>{title}</h2>
       </Card>
     )
   }
   ```

3. **Use it:**
   ```typescript
   import { MyComponent } from '@/components/game/MyComponent'

   <MyComponent title="Hello!" />
   ```

### Adding a New Screen/Phase

1. **Create feature folder:**
   ```bash
   mkdir src/features/my-feature
   ```

2. **Create screen component:**
   ```typescript
   // src/features/my-feature/MyScreen.tsx
   export function MyScreen() {
     return <div>My Screen</div>
   }
   ```

3. **Add route in App.tsx:**
   ```typescript
   import { MyScreen } from './features/my-feature/MyScreen'

   // Add to switch statement in renderScreen()
   case 'my-phase':
     return <MyScreen />
   ```

### Adding a Store Action

1. **Edit the appropriate store:**
   ```typescript
   // src/stores/gameStore.ts

   export const useGameStore = create<GameStore>((set) => ({
     // ... existing state

     // Add new action
     myNewAction: (param: string) => {
       set((state) => ({
         // Update state
         someValue: param
       }))
     }
   }))
   ```

2. **Use in component:**
   ```typescript
   const myNewAction = useGameStore((state) => state.myNewAction)

   myNewAction('new value')
   ```

### Adding a Firebase Service Function

1. **Edit service file:**
   ```typescript
   // src/services/firestore.ts

   /**
    * My new Firebase function
    */
   export async function myFirebaseFunction(param: string): Promise<void> {
     const docRef = doc(db, 'collection', param)
     await setDoc(docRef, { data: 'value' })
   }
   ```

2. **Export from index:**
   ```typescript
   // src/services/index.ts
   export { myFirebaseFunction } from './firestore'
   ```

3. **Use in component or store:**
   ```typescript
   import { myFirebaseFunction } from '@/services'

   await myFirebaseFunction('param')
   ```

## Debugging Tips

### React DevTools

Install the React DevTools browser extension:
- View component tree
- Inspect props and state
- Track re-renders
- Profiler for performance

### Console Logging

The app includes helpful console logs:

```typescript
// Enable verbose logging
localStorage.setItem('debug', 'true')

// Check Firebase connection
console.log('Firebase initialized:', app)

// Check store state
console.log('Game state:', useGameStore.getState())
```

### Common Debugging Scenarios

**"Why isn't my component updating?"**
- Check if you're selecting the right state from the store
- Verify Firebase listener is running
- Look for console errors

**"Why is Firebase not working?"**
- Check `.env` file has correct credentials
- Verify Firebase rules are deployed
- Check browser console for Firebase errors
- Verify anonymous auth is enabled

**"Why are animations janky?"**
- Check if you're animating transform/opacity (GPU accelerated)
- Avoid animating layout properties (width, height, margin)
- Use `will-change` sparingly

### Firebase Debugging

```typescript
// Check if user is authenticated
import { getAuth } from 'firebase/auth'
const auth = getAuth()
console.log('Current user:', auth.currentUser)

// Test Firestore read
import { doc, getDoc } from 'firebase/firestore'
const docRef = doc(db, 'games', 'TEST123')
const docSnap = await getDoc(docRef)
console.log('Doc exists:', docSnap.exists())

// Check Realtime Database connection
import { ref, onValue } from 'firebase/database'
const connectedRef = ref(realtimeDb, '.info/connected')
onValue(connectedRef, (snap) => {
  console.log('Connected to Realtime DB:', snap.val())
})
```

## Performance Optimization

### Best Practices

1. **Selector Functions in Zustand**
   ```typescript
   // Good - only re-renders when roomCode changes
   const roomCode = useGameStore((state) => state.roomCode)

   // Bad - re-renders on ANY state change
   const { roomCode } = useGameStore()
   ```

2. **Memoization**
   ```typescript
   import { useMemo } from 'react'

   const sortedPlayers = useMemo(() =>
     players.sort((a, b) => b.score - a.score),
     [players]
   )
   ```

3. **Lazy Loading**
   ```typescript
   import { lazy, Suspense } from 'react'

   const HeavyComponent = lazy(() => import('./HeavyComponent'))

   <Suspense fallback={<div>Loading...</div>}>
     <HeavyComponent />
   </Suspense>
   ```

4. **Optimize Firebase Reads**
   - Use listeners only where needed
   - Clean up listeners on unmount
   - Limit query results

### Bundle Size

Check bundle size:
```bash
npm run build
# Check dist/ folder size
```

Analyze bundle:
```bash
npm install -D vite-plugin-visualizer
# Add to vite.config.ts and rebuild
```

## Common Issues

### "Module not found" errors

```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

### "Firebase error: Permission denied"

- Make sure security rules are deployed
- Verify user is authenticated
- Check rule conditions match your use case

### "Port 5173 already in use"

```bash
# Kill the process
lsof -ti:5173 | xargs kill -9

# Or use a different port
npm run dev -- --port 3000
```

### "Tests failing"

```bash
# Clear test cache
npm test -- --clearCache

# Run with verbose output
npm test -- --reporter=verbose
```

### "Canvas not drawing"

- Check if touch events are being captured
- Verify `pointerdown`, `pointermove`, `pointerup` listeners
- Make sure canvas has `touch-action: none` CSS

### ".env variables not loading"

- Make sure variables start with `VITE_`
- Restart dev server after editing `.env`
- Check `.env` is in root directory

## Next Steps

Now that you're set up:

1. **Explore the code** - Read through existing components
2. **Review architecture** - See [ARCHITECTURE.md](/docs/ARCHITECTURE.md)
3. **Check the API** - See [API.md](/docs/API.md)
4. **Run tests** - See [TESTING.md](/docs/TESTING.md)
5. **Make changes** - Follow [CONTRIBUTING.md](/CONTRIBUTING.md)

## Getting Help

- **Documentation:** Check [/docs](/docs) for guides
- **Issues:** [GitHub Issues](https://github.com/yourusername/drawma/issues)
- **Discussions:** [GitHub Discussions](https://github.com/yourusername/drawma/discussions)

---

**Happy coding!**
