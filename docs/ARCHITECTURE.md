# Drawma Architecture

**Last Updated:** October 27, 2025

This document describes the technical architecture, design decisions, and system design of Drawma.

## Table of Contents

- [System Overview](#system-overview)
- [Architecture Diagram](#architecture-diagram)
- [Technology Stack](#technology-stack)
- [Data Architecture](#data-architecture)
- [State Management](#state-management)
- [Real-Time Synchronization](#real-time-synchronization)
- [Security](#security)
- [Performance Optimizations](#performance-optimizations)
- [Design Decisions](#design-decisions)
- [Scalability](#scalability)

## System Overview

Drawma is a **client-heavy**, **real-time multiplayer** web application built with React and Firebase. The architecture prioritizes:

- **Low latency** - Real-time drawing sync and instant state updates
- **Scalability** - Support up to 30 players per game
- **Reliability** - Reconnection handling and presence tracking
- **Developer experience** - Type-safe, maintainable codebase

### High-Level Architecture

```
┌──────────────────────────────────────────────────────────────────┐
│                          Client (Browser)                         │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │                     React Application                       │  │
│  │  ┌──────────────┐  ┌──────────────┐  ┌─────────────────┐  │  │
│  │  │   Features   │  │  Components  │  │      Hooks      │  │  │
│  │  │  (Screens)   │  │  (UI Parts)  │  │   (Logic)       │  │  │
│  │  └──────┬───────┘  └──────┬───────┘  └────────┬────────┘  │  │
│  │         └──────────────────┴──────────────────┬┘           │  │
│  │                                               │             │  │
│  │                    ┌──────────────────────────▼──┐          │  │
│  │                    │    Zustand Stores           │          │  │
│  │                    │  - gameStore                │          │  │
│  │                    │  - playerStore              │          │  │
│  │                    │  - drawingStore             │          │  │
│  │                    │  - submissionStore          │          │  │
│  │                    └──────────────┬──────────────┘          │  │
│  │                                   │                         │  │
│  │                    ┌──────────────▼──────────────┐          │  │
│  │                    │    Firebase Services        │          │  │
│  │                    │  - auth.ts                  │          │  │
│  │                    │  - firestore.ts             │          │  │
│  │                    │  - realtime.ts              │          │  │
│  │                    │  - prompts.ts               │          │  │
│  │                    │  - presence.ts              │          │  │
│  │                    └──────────────┬──────────────┘          │  │
│  └────────────────────────────────────┼──────────────────────  │  │
└─────────────────────────────────────────┼─────────────────────────┘
                                          │
                          ┌───────────────▼────────────────┐
                          │      Firebase Backend          │
                          │  ┌──────────────────────────┐  │
                          │  │  Firestore Database      │  │
                          │  │  - Game sessions         │  │
                          │  │  - Players               │  │
                          │  │  - Rounds                │  │
                          │  │  - Prompts               │  │
                          │  └──────────────────────────┘  │
                          │  ┌──────────────────────────┐  │
                          │  │  Realtime Database       │  │
                          │  │  - Drawing strokes       │  │
                          │  │  - Live sync             │  │
                          │  └──────────────────────────┘  │
                          │  ┌──────────────────────────┐  │
                          │  │  Authentication          │  │
                          │  │  - Anonymous users       │  │
                          │  │  - Session management    │  │
                          │  └──────────────────────────┘  │
                          │  ┌──────────────────────────┐  │
                          │  │  Hosting                 │  │
                          │  │  - Static assets         │  │
                          │  │  - CDN delivery          │  │
                          │  └──────────────────────────┘  │
                          └────────────────────────────────┘
```

## Architecture Diagram

### Component Hierarchy

```
App.tsx (Router)
├── LandingPage
│   ├── CreateGame button
│   └── JoinGame form
├── AvatarCreation
│   ├── DrawingCanvas
│   └── NameInput
├── Lobby
│   ├── PlayerList
│   ├── RoomCodeDisplay
│   └── GameSettings (host only)
├── DrawingPhase
│   ├── DrawingCanvas (active)
│   ├── Timer
│   └── PromptDisplay
├── SubmittingPhase
│   ├── DrawingViewer (read-only)
│   ├── AnswerInput
│   └── Timer
├── GuessingPhase
│   ├── DrawingViewer
│   ├── AnswerCards
│   └── Timer
├── RecapPhase
│   ├── DrawingViewer
│   ├── ResultsBreakdown
│   └── ScoreDisplay
├── FinalResults
│   ├── Leaderboard
│   └── ActionButtons
└── SpectatorView
    └── (mirrors active phase, read-only)
```

### Data Flow

**Example: Drawing Stroke Sync**

```
User draws on canvas
        ↓
DrawingCanvas component captures pointer events
        ↓
drawingStore.addToStroke(point)
        ↓
drawingStore.endStroke(color, size)
        ↓
realtime.saveStroke(roomCode, roundNumber, stroke)
        ↓
Firebase Realtime Database writes stroke
        ↓
All clients listening receive update
        ↓
realtime.subscribeToStrokes callback fires
        ↓
drawingStore.addStroke(stroke)
        ↓
DrawingViewer components re-render with new stroke
```

## Technology Stack

### Frontend (Client)

| Technology | Version | Purpose |
|------------|---------|---------|
| React | 18.3 | UI framework |
| TypeScript | 5.6 | Type safety |
| Vite | 6.0 | Build tool & dev server |
| Tailwind CSS | 3.4 | Utility-first styling |
| shadcn/ui | Latest | Accessible component library |
| Framer Motion | 12.x | Animations |
| Zustand | 5.0 | State management |
| Lucide React | Latest | Icon library |

### Backend (Firebase)

| Service | Purpose |
|---------|---------|
| Firestore | Game sessions, players, rounds, prompts |
| Realtime Database | Drawing strokes (live sync) |
| Authentication | Anonymous user sessions |
| Hosting | Static asset hosting & CDN |

### Testing & DevTools

| Tool | Purpose |
|------|---------|
| Vitest | Unit testing |
| Playwright | E2E testing |
| React Testing Library | Component testing |
| ESLint | Code linting |
| TypeScript | Type checking |

## Data Architecture

### Firestore Structure

```
/games/{roomCode}
  roomCode: string
  hostId: string
  status: 'lobby' | 'playing' | 'finished'
  settings: {
    rounds: number
    drawTime: number
    guessTime: number
  }
  currentRound: number
  currentDrawerId: string
  currentPrompt: string
  usedPrompts: string[]
  playerOrder: string[]
  createdAt: number

/games/{roomCode}/players/{playerId}
  id: string
  name: string
  color: string
  avatar: string (base64)
  score: number
  isSpectator: boolean
  connected: boolean
  isHost: boolean

/games/{roomCode}/rounds/{roundNumber}
  roundNumber: number
  drawerId: string
  prompt: string
  drawing: string (base64)
  fakeAnswers: {
    [playerId]: string
  }
  guesses: {
    [playerId]: string
  }
  scores: {
    [playerId]: number
  }

/prompts/{promptId}
  text: string
  category: 'easy' | 'medium' | 'hard'
```

### Realtime Database Structure

```
/drawings/{roomCode}/{roundNumber}/strokes
  0: {
    points: [{x: number, y: number}, ...]
    color: string
    size: number
  }
  1: { ... }
  2: { ... }
```

### Why Two Databases?

**Firestore** - Structured data, queries, transactions
- Game state (phase, round, settings)
- Player profiles and scores
- Round results and submissions
- Prompts catalog

**Realtime Database** - Live synchronization, low latency
- Drawing strokes (high-frequency updates)
- Presence tracking
- Real-time canvas sync

This hybrid approach optimizes for both:
- **Query flexibility** (Firestore for complex game logic)
- **Real-time performance** (Realtime DB for drawing sync)

## State Management

### Zustand Stores

Drawma uses **Zustand** for lightweight, performant state management without boilerplate.

#### Why Zustand?

- **Simple API** - No providers, no reducers
- **Performant** - Fine-grained selectors prevent unnecessary re-renders
- **TypeScript-friendly** - Full type inference
- **Devtools** - Redux DevTools integration
- **Small bundle** - ~1KB gzipped

#### Store Separation

| Store | Responsibility |
|-------|----------------|
| `gameStore` | Game session, phase, timer, settings |
| `playerStore` | Player list, scores, local player data |
| `drawingStore` | Canvas state, strokes, tools |
| `submissionStore` | Fake answers, guesses |

**Rationale:** Separate stores reduce re-renders. A score update doesn't re-render the canvas.

#### Subscription Pattern

```typescript
// Only re-renders when roomCode changes
const roomCode = useGameStore((state) => state.roomCode)

// NOT recommended - re-renders on ANY state change
const store = useGameStore()
```

## Real-Time Synchronization

### Firebase Listeners

Drawma uses Firebase real-time listeners for instant updates:

```typescript
// Subscribe to game state
const unsubscribe = subscribeToGame(roomCode, (gameData) => {
  gameStore.syncFromFirebase(gameData)
})

// Cleanup on unmount
return () => unsubscribe()
```

### Optimistic Updates

Some actions update local state immediately, then sync to Firebase:

```typescript
// Update local state first
drawingStore.addToStroke(point)

// Sync to Firebase (background)
saveStroke(roomCode, roundNumber, stroke)
```

### Conflict Resolution

Last-write-wins for most operations:
- Phase transitions controlled by host
- Scores use atomic increments (Firestore increment)
- Drawing strokes are append-only (no conflicts)

## Security

### Firebase Security Rules

#### Firestore Rules

```javascript
// Games collection
match /games/{roomCode} {
  // Anyone authenticated can read
  allow read: if request.auth != null;

  // Only host can update game settings
  allow update: if request.auth != null &&
    request.auth.uid == resource.data.hostId;

  // Anyone can create
  allow create: if request.auth != null;

  // Players subcollection
  match /players/{playerId} {
    allow read: if request.auth != null;
    allow create: if request.auth != null;

    // Can only update own player data
    allow update: if request.auth != null &&
      request.auth.uid == playerId;
  }
}

// Prompts are read-only
match /prompts/{promptId} {
  allow read: if request.auth != null;
  allow write: if false;
}
```

#### Realtime Database Rules

```json
{
  "rules": {
    "drawings": {
      "$roomCode": {
        "$roundNumber": {
          ".read": "auth != null",
          ".write": "auth != null"
        }
      }
    }
  }
}
```

### Authentication

- **Anonymous auth** - No signup required
- **Session-based** - User IDs tied to browser session
- **Reconnection** - Sessions saved to localStorage
- **No sensitive data** - Only game data, no PII

### Input Validation

- **Room codes** - 6 characters, alphanumeric, no ambiguous chars
- **Player names** - 1-20 characters
- **Fake answers** - Client-side length limits
- **Scores** - Server-side validation (non-negative, increment-only)

## Performance Optimizations

### Bundle Size

- **Tree shaking** - Vite removes unused code
- **Code splitting** - Lazy load heavy features
- **Firebase modular SDK** - Import only what you need

```typescript
// Good - only imports what's needed
import { doc, getDoc } from 'firebase/firestore'

// Bad - imports entire SDK
import firebase from 'firebase'
```

### Rendering Optimizations

1. **Selector-based subscriptions** - Prevent unnecessary re-renders
2. **Memoization** - Cache expensive computations
3. **React.memo** - Prevent pure component re-renders
4. **Virtual lists** - For large player lists (if needed)

### Canvas Performance

- **Pointer events** - Unified mouse + touch handling
- **RAF-based rendering** - Smooth 60fps drawing
- **Stroke batching** - Group multiple points before sync
- **GPU acceleration** - Use `transform` and `opacity` for animations

### Firebase Optimizations

1. **Batch writes** - Combine multiple Firestore operations
2. **Indexed queries** - Efficient data retrieval
3. **Listener cleanup** - Prevent memory leaks
4. **Offline persistence** - Cache data locally
5. **Denormalization** - `playerOrder` array in game doc (avoid subcollection query)

### Network Optimization

- **CDN delivery** - Firebase Hosting uses global CDN
- **Asset compression** - Gzip/Brotli for text assets
- **Image optimization** - Base64 avatars are small (< 5KB)
- **Lazy loading** - Load heavy components on demand

## Design Decisions

### Why React?

- **Component model** - Natural fit for game screens
- **Ecosystem** - Rich library ecosystem
- **Performance** - Virtual DOM and efficient updates
- **Developer experience** - Great tooling and community

### Why TypeScript?

- **Type safety** - Catch errors at compile time
- **Better refactoring** - Rename with confidence
- **Documentation** - Types serve as inline docs
- **IDE support** - Autocomplete and IntelliSense

### Why Firebase?

**Pros:**
- **Real-time sync** - Built-in WebSocket connections
- **No backend code** - Focus on frontend
- **Scalable** - Handles traffic spikes
- **Free tier** - Generous for small projects
- **Authentication** - Anonymous auth built-in

**Cons:**
- **Vendor lock-in** - Tied to Google Cloud
- **Cost at scale** - Can get expensive with high usage
- **Limited queries** - Not as flexible as SQL

**Alternatives considered:**
- Supabase (PostgreSQL-based, more flexible queries)
- Socket.io + Node.js (more control, more complexity)
- PubNub (real-time focus, less game logic)

**Why Firebase won:** Best balance of features, ease of use, and free tier for MVP.

### Why Zustand over Redux?

- **Less boilerplate** - No actions, reducers, providers
- **Smaller bundle** - 1KB vs 3KB+
- **Simpler API** - Easier for contributors to learn
- **Performance** - Fine-grained selectors

### Why Tailwind CSS?

- **Utility-first** - Rapid prototyping
- **Consistency** - Design tokens built-in
- **Performance** - Purges unused CSS
- **No naming fatigue** - No need to invent class names
- **shadcn/ui** - Excellent component library using Tailwind

### Why Vite over Create React App?

- **Faster dev server** - Instant hot reload
- **Faster builds** - ESBuild vs Webpack
- **Modern defaults** - ES modules, TypeScript
- **Better DX** - Cleaner output, better errors

## Scalability

### Current Limits

- **30 players per game** - Enforced in security rules
- **Unlimited spectators** - Read-only access
- **Unlimited games** - Each game is independent

### Firebase Quotas (Free Tier)

| Resource | Limit | Drawma Usage |
|----------|-------|--------------|
| Firestore reads | 50K/day | ~500 reads per game |
| Firestore writes | 20K/day | ~200 writes per game |
| Realtime DB bandwidth | 10GB/month | ~5MB per game |
| Hosting bandwidth | 10GB/month | ~1MB per player |
| Authentication | 10K/month | 1 per player |

**Estimate:** Free tier supports ~100-200 concurrent games/day.

### Scaling Strategy

**Vertical (optimize per game):**
- Reduce unnecessary Firebase reads
- Batch writes where possible
- Cache static data (prompts)
- Compress avatar images

**Horizontal (handle more games):**
- Upgrade to Firebase Blaze plan (pay-as-you-go)
- Implement game cleanup (delete old games)
- Add analytics to monitor usage
- Consider regional optimization

### Potential Bottlenecks

1. **Drawing sync latency** - Mitigated by Realtime Database
2. **Firestore read costs** - Use listeners instead of polling
3. **Large player lists** - Virtual scrolling if > 30 players becomes feasible
4. **Avatar storage** - Base64 in documents vs Cloud Storage

### Future Improvements

- **Game archival** - Move finished games to cheaper storage
- **Prompt caching** - Cache prompts in localStorage
- **WebRTC** - Peer-to-peer drawing sync (complex)
- **Sharding** - Multiple Firebase projects by region

## Monitoring & Observability

### Client-Side

- **Console logs** - Development debugging
- **Error boundaries** - Catch React errors gracefully
- **Performance monitoring** - Web Vitals tracking

### Firebase Console

- **Firestore usage** - Monitor read/write counts
- **Authentication** - Track active users
- **Hosting metrics** - Bandwidth and requests
- **Realtime Database** - Connection counts

### Future Additions

- **Sentry** - Error tracking and reporting
- **Analytics** - User behavior insights
- **Performance monitoring** - Firebase Performance SDK
- **Custom dashboards** - Track game metrics

## Architecture Evolution

### V1.0 (Current - MVP)

- Anonymous authentication
- Single color per player
- No accounts or persistence
- Local-only game history

### V1.1 (Planned)

- Player accounts (optional)
- Game history and stats
- Custom prompt packs
- Social features (friend lists)

### V2.0 (Future)

- Team mode
- Tournament system
- Custom avatars and themes
- Replay system
- Advanced moderation tools

## Key Takeaways

1. **Client-heavy architecture** - Most logic in React, Firebase for sync
2. **Hybrid database** - Firestore for structure, Realtime DB for speed
3. **Type safety** - TypeScript throughout
4. **Performance-focused** - Optimistic updates, efficient re-renders
5. **Scalable foundation** - Can grow with demand
6. **Developer-friendly** - Well-structured, documented, tested

## References

- [Firebase Documentation](https://firebase.google.com/docs)
- [React Documentation](https://react.dev)
- [Zustand Documentation](https://github.com/pmndrs/zustand)
- [Tailwind CSS](https://tailwindcss.com)

---

**Questions about architecture?** Check the code or open a discussion!
