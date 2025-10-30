# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Drawma is a browser-based multiplayer drawing and guessing party game supporting up to 30 simultaneous players. Players draw prompts, submit fake answers, and guess the correct prompt to earn points.

**Key Game Rules:**
- Each player gets a unique color assigned at game start (no eraser allowed)
- Scoring: 1000 pts for correct guess, 1000 pts to drawer per correct guess, 500 pts per fooled player
- Room-based gameplay with 6-character codes
- 3+ players minimum to start

## Tech Stack

- **Frontend:** React + TypeScript, Vite, Tailwind CSS, shadcn/ui
- **State Management:** Zustand
- **Backend:** Firebase (Firestore + Realtime Database + Auth + Hosting)
- **Drawing:** Canvas API with mouse and touch support
- **Testing:** Vitest (unit), Playwright (E2E)

## Project Structure

```
/src
  /components     - Reusable UI components
  /features       - Feature-specific components (drawing, lobby, gameplay phases)
  /hooks          - Custom React hooks
  /lib            - Utilities and helper functions
  /stores         - Zustand state management stores
  /types          - TypeScript type definitions
  /services       - Firebase service layer (Firestore, Realtime DB, Auth)
  /assets         - Images, sound effects, fonts
```

## Architecture & Key Concepts

### Firebase Data Architecture

**Firestore** handles game sessions, players, rounds, and prompts:
- `/games/{roomCode}` - Game session metadata and settings
- `/games/{roomCode}/players/{playerId}` - Player data (name, color, avatar, score)
- `/games/{roomCode}/rounds/{roundNumber}` - Round results and submissions
- `/prompts/{promptId}` - Prompt database

**Realtime Database** handles real-time drawing strokes:
- `/drawings/{roomCode}/{roundNumber}` - Stroke data for live drawing sync

### State Management Strategy

Use Zustand for client-side state with Firebase listeners syncing server state. Key stores:
- Game state (phase, round, timer, current drawer)
- Player state (local player info, all players list)
- Drawing state (strokes, canvas data)
- Submissions state (fake answers, guesses)

### Game Phase Flow

The game cycles through distinct phases:
1. `lobby` - Players join, host configures settings
2. `drawing` - Current drawer draws their prompt
3. `submitting` - Other players submit fake answers
4. `guessing` - All players guess the correct prompt
5. `recap` - Show results and award points
6. `final` - Game over, show winner

Each phase has specific UI components in `/src/features/[phase]`.

### Real-time Synchronization

- **Player actions** (join, submit, guess) write to Firestore
- **Drawing strokes** stream through Realtime Database for low latency
- **Game state changes** broadcast via Firestore listeners
- **Timers** sync across clients using server timestamps

### Canvas Drawing System

Drawing uses native Canvas API with:
- Touch event handling for mobile (use `touchstart`, `touchmove`, `touchend`)
- Mouse event handling for desktop
- Stroke recording: `{ points: [x, y][], color, size }`
- Canvas-to-image conversion for storage (base64 or blob)
- "Undo last stroke" by removing last stroke from array (not a full eraser)

## Development Commands

*Note: Commands will be added once project is initialized with package.json*

Expected commands after setup:
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run test` - Run unit tests
- `npm run test:e2e` - Run Playwright E2E tests
- `npm run lint` - Lint code

## Firebase Configuration

Firebase config should be stored in `/src/lib/firebase.ts` and use environment variables:
```
VITE_FIREBASE_API_KEY
VITE_FIREBASE_AUTH_DOMAIN
VITE_FIREBASE_PROJECT_ID
VITE_FIREBASE_STORAGE_BUCKET
VITE_FIREBASE_MESSAGING_SENDER_ID
VITE_FIREBASE_APP_ID
```

Never commit `.env` files with real credentials.

## Design Principles

**Visual Style:** Fun, quirky, playful with bright saturated colors, rounded shapes, and bouncy animations. Think party game aesthetics.

**Fonts:** Use playful fonts like Comic Neue or Fredoka (via Google Fonts)

**Animations:** Spring-based animations for interactive elements, confetti for celebrations, smooth transitions between game phases

**Mobile-First:** Touch-optimized UI, responsive canvas sizing, large tap targets

## Important Constraints & Design Decisions

1. **No Eraser:** Players cannot erase - they can only undo the last stroke
2. **Single Color:** Each player assigned one color for the entire game session
3. **30 Player Cap:** Technical limitation due to Firebase and real-time sync
4. **Anonymous Auth:** V1 has no persistent accounts or login
5. **Prompt Uniqueness:** Prompts cannot repeat within a single game session
6. **Spectator Mode:** Spectators can watch but not participate
7. **No Host Controls:** V1 doesn't support kicking/banning players

## Testing Considerations

- Test drawing canvas on actual mobile devices (iOS Safari, Chrome Android)
- Test real-time sync with multiple browser windows
- Test Firebase security rules prevent unauthorized writes
- Test reconnection scenarios (disconnect mid-round, rejoin)
- Test with 30 concurrent players for performance/quota limits

## Security Rules

Firebase security rules must:
- Restrict game writes to authenticated players only
- Prevent players from modifying other players' data
- Validate data types and required fields
- Prevent joining full games (30 player max)
- Rate limit writes to prevent abuse

## Detailed Planning Reference

See `PROJECT_PLAN.md` for:
- Complete feature checklist with 100+ trackable items
- Detailed phase-by-phase implementation guide
- Prompt database examples (50+ weird/funny prompts)
- Firebase data structure schemas
- UI/UX specifications for each game phase
- Testing strategy and deployment plan

Always check `PROJECT_PLAN.md` checkboxes to track progress and ensure no features are missed.
