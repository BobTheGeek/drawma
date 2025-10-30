# Drawma UI Component Library

A comprehensive, mobile-first UI component library for the Drawma multiplayer drawing game. Built with React, TypeScript, Tailwind CSS, and shadcn/ui.

## Table of Contents

- [Overview](#overview)
- [Installation](#installation)
- [Base Components (shadcn/ui)](#base-components)
- [Custom Game Components](#custom-game-components)
- [Layout Components](#layout-components)
- [Usage Examples](#usage-examples)

## Overview

This component library provides:
- **8 shadcn/ui base components**: Button, Input, Card, Avatar, Badge, Tabs, Progress, Label
- **6 custom game components**: Timer, PlayerList, RoomCodeDisplay, AnswerCard, ScoreDisplay, PhaseIndicator
- **1 layout component**: GameLayout

All components are:
- Fully typed with TypeScript
- Mobile-responsive (mobile-first design)
- Accessible (ARIA labels, keyboard navigation)
- Animated with Framer Motion
- Styled with Tailwind CSS utilities

## Installation

All components are already installed. To use them in your code:

```tsx
import {
  Button,
  Timer,
  PlayerList,
  GameLayout
} from '@/components'
```

## Base Components

### Button

Standard button with variants and sizes.

```tsx
<Button variant="default" size="lg">
  Start Game
</Button>
```

### Card

Container for content sections.

```tsx
<Card>
  <CardHeader>
    <CardTitle>Title</CardTitle>
  </CardHeader>
  <CardContent>Content here</CardContent>
</Card>
```

### Avatar, Badge, Tabs, Progress, Label, Input

See shadcn/ui documentation for full API.

## Custom Game Components

### Timer

Displays a countdown timer with progress bar and warning state.

**Props:**
- `seconds: number` - Current time remaining
- `totalSeconds?: number` - Total duration for progress (default: 60)
- `warningThreshold?: number` - Seconds to trigger warning state (default: 10)
- `className?: string` - Additional CSS classes

**Example:**
```tsx
<Timer
  seconds={45}
  totalSeconds={60}
  warningThreshold={10}
/>
```

**Features:**
- Bounce animation when in warning state
- Progress bar visualization
- MM:SS time format
- Color changes: primary (normal) → destructive (warning)

---

### PlayerList

Grid layout of player avatars with names, scores, and status indicators.

**Props:**
- `players: Player[]` - Array of player objects
- `currentDrawerId?: string` - ID of current drawer (highlighted)
- `showScores?: boolean` - Show score badges (default: true)
- `className?: string` - Additional CSS classes

**Example:**
```tsx
<PlayerList
  players={players}
  currentDrawerId="player-123"
  showScores={true}
/>
```

**Features:**
- Responsive grid: 3 cols (mobile) → 5 cols (tablet) → 6+ cols (desktop)
- Connection status indicator (green dot = online)
- Crown icon for leading player(s)
- Pencil icon for current drawer
- Host badge
- Spectator badge
- Drawer gets animated glow border

---

### RoomCodeDisplay

Large, prominent display of the 6-character room code with copy button.

**Props:**
- `roomCode: string` - The 6-character room code
- `showCopyButton?: boolean` - Show copy button (default: true)
- `className?: string` - Additional CSS classes

**Example:**
```tsx
<RoomCodeDisplay
  roomCode="ABC123"
  showCopyButton={true}
/>
```

**Features:**
- Monospace font for code
- Copy to clipboard functionality
- Success animation on copy
- Toast notification
- Fade-out success message after 2s

---

### AnswerCard

Clickable card for selecting answers during the guessing phase.

**Props:**
- `answer: Answer` - Answer object with `id`, `text`, `isCorrect`, `submittedBy?`
- `selected: boolean` - Whether this card is selected
- `onClick: () => void` - Click handler
- `disabled?: boolean` - Disable interaction (default: false)
- `className?: string` - Additional CSS classes

**Example:**
```tsx
<AnswerCard
  answer={{ id: '1', text: 'A cat', isCorrect: true }}
  selected={selectedId === '1'}
  onClick={() => setSelectedId('1')}
  disabled={hasGuessed}
/>
```

**Features:**
- Hover/scale animation
- Selected state: gradient background + checkmark
- Bounce animation on click
- Keyboard accessible (Enter/Space)
- Minimum 44px touch target
- Ripple effect

---

### ScoreDisplay

Animated score counter with delta indicator.

**Props:**
- `score: number` - Current score value
- `delta?: number` - Score change (shows +X indicator)
- `animate?: boolean` - Enable count-up animation (default: true)
- `className?: string` - Additional CSS classes
- `label?: string` - Label text (default: "Score")

**Example:**
```tsx
<ScoreDisplay
  score={2500}
  delta={1000}
  animate={true}
  label="Score"
/>
```

**Features:**
- Spring animation for smooth counting
- +X indicator with upward float animation
- Auto-hide delta after 2s
- Scale/bounce when score increases
- Locale-formatted numbers (e.g., 1,000)

---

### PhaseIndicator

Shows current game phase with icon and label.

**Props:**
- `phase: GamePhase` - Current phase: 'lobby' | 'drawing' | 'submitting' | 'guessing' | 'recap' | 'final'
- `className?: string` - Additional CSS classes
- `showLabel?: boolean` - Show text label (default: true)

**Example:**
```tsx
<PhaseIndicator
  phase="drawing"
  showLabel={true}
/>
```

**Features:**
- Animated icon (wiggle/rotate)
- Color-coded by phase:
  - Lobby: Blue (Users icon)
  - Drawing: Purple (Pencil icon)
  - Submitting: Orange (Keyboard icon)
  - Guessing: Yellow (Lightbulb icon)
  - Recap: Green (Trophy icon)
  - Final: Pink (Crown icon)
- Fade transition when phase changes

---

## Layout Components

### GameLayout

Main container for game screens with header, footer, and phase-based background.

**Props:**
- `children: ReactNode` - Main content
- `showHeader?: boolean` - Show header (default: true)
- `showFooter?: boolean` - Show footer (default: true)
- `phase?: GamePhase` - Current phase for background gradient (default: 'lobby')
- `header?: ReactNode` - Custom header content
- `footer?: ReactNode` - Custom footer content
- `className?: string` - Additional CSS classes

**Example:**
```tsx
<GameLayout
  phase="drawing"
  header={
    <div className="flex items-center justify-between w-full">
      <RoomCodeDisplay roomCode="ABC123" />
      <PhaseIndicator phase="drawing" />
      <Timer seconds={60} />
    </div>
  }
  footer={
    <div className="flex justify-center">
      <p>Round 2 of 5</p>
    </div>
  }
>
  {/* Your game content here */}
</GameLayout>
```

**Features:**
- Sticky header and footer
- Phase-based gradient backgrounds (smooth transitions)
- Container with max-width and responsive padding
- Backdrop blur effects on header/footer
- Animated entry (fade + slide)

---

## Usage Examples

### Lobby Screen

```tsx
import { GameLayout, RoomCodeDisplay, PlayerList, Button } from '@/components'

export function LobbyScreen() {
  const players = usePlayers()
  const roomCode = useRoomCode()

  return (
    <GameLayout phase="lobby">
      <div className="flex flex-col items-center gap-8">
        <RoomCodeDisplay roomCode={roomCode} />
        <PlayerList players={players} showScores={false} />
        <Button size="lg" onClick={startGame}>
          Start Game
        </Button>
      </div>
    </GameLayout>
  )
}
```

### Drawing Phase

```tsx
import { GameLayout, PhaseIndicator, Timer, PlayerList } from '@/components'

export function DrawingPhase() {
  const players = usePlayers()
  const timeRemaining = useTimer()
  const currentDrawerId = useCurrentDrawer()

  return (
    <GameLayout
      phase="drawing"
      header={
        <div className="flex items-center justify-between w-full">
          <PhaseIndicator phase="drawing" />
          <Timer seconds={timeRemaining} totalSeconds={90} />
        </div>
      }
    >
      <PlayerList
        players={players}
        currentDrawerId={currentDrawerId}
        showScores={true}
      />
      {/* Canvas component here */}
    </GameLayout>
  )
}
```

### Guessing Phase

```tsx
import { GameLayout, AnswerCard, Timer } from '@/components'

export function GuessingPhase() {
  const answers = useAnswers()
  const [selectedId, setSelectedId] = useState<string>()
  const timeRemaining = useTimer()

  return (
    <GameLayout
      phase="guessing"
      footer={<Timer seconds={timeRemaining} totalSeconds={45} />}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {answers.map(answer => (
          <AnswerCard
            key={answer.id}
            answer={answer}
            selected={selectedId === answer.id}
            onClick={() => setSelectedId(answer.id)}
          />
        ))}
      </div>
    </GameLayout>
  )
}
```

### Recap Screen

```tsx
import { GameLayout, ScoreDisplay, PlayerList } from '@/components'

export function RecapScreen() {
  const players = usePlayers()
  const myScore = useMyScore()
  const scoreDelta = useScoreDelta()

  return (
    <GameLayout phase="recap">
      <div className="flex flex-col items-center gap-8">
        <ScoreDisplay
          score={myScore}
          delta={scoreDelta}
          animate={true}
        />
        <PlayerList players={players} showScores={true} />
      </div>
    </GameLayout>
  )
}
```

---

## Component File Structure

```
src/components/
├── ui/                          # UI components
│   ├── button.tsx              # shadcn Button
│   ├── input.tsx               # shadcn Input
│   ├── card.tsx                # shadcn Card
│   ├── avatar.tsx              # shadcn Avatar
│   ├── badge.tsx               # shadcn Badge
│   ├── tabs.tsx                # shadcn Tabs
│   ├── progress.tsx            # shadcn Progress (extended with indicatorClassName)
│   ├── label.tsx               # shadcn Label
│   ├── timer.tsx               # Custom Timer
│   ├── player-list.tsx         # Custom PlayerList
│   ├── room-code-display.tsx   # Custom RoomCodeDisplay
│   ├── answer-card.tsx         # Custom AnswerCard
│   ├── score-display.tsx       # Custom ScoreDisplay
│   ├── phase-indicator.tsx     # Custom PhaseIndicator
│   └── index.ts                # Barrel export
├── layout/                      # Layout components
│   ├── game-layout.tsx         # Main game container
│   └── index.ts                # Barrel export
├── index.ts                     # Root barrel export
└── README.md                    # This file
```

## Design System

### Colors
- Uses CSS variables from `index.css`
- Primary, secondary, accent, destructive, muted, etc.
- Defined in `tailwind.config.js`

### Typography
- Display font: `Fredoka` (fun, playful)
- Body font: `Inter` (readable)

### Spacing
- Mobile-first responsive spacing
- Breakpoints: `sm`, `md`, `lg`, `xl`

### Animations
- Framer Motion for complex animations
- CSS transitions for simple state changes
- All animations under 300ms for snappy feel
- Respects `prefers-reduced-motion`

---

## Accessibility

All components follow accessibility best practices:
- Semantic HTML elements
- ARIA labels and roles
- Keyboard navigation support
- Minimum 44×44px touch targets
- Focus visible states
- Color contrast meets WCAG AA standards

---

## TypeScript Support

All components are fully typed:
- Exported prop types for each component
- Strict mode enabled
- Import types via:
  ```tsx
  import type { TimerProps, PlayerListProps } from '@/components'
  ```

---

## Contributing

When adding new components:
1. Create component in appropriate directory (`ui/` or `layout/`)
2. Export types and component
3. Add to `index.ts` barrel file
4. Document props and usage in this README
5. Ensure mobile responsiveness
6. Add animations where appropriate
7. Test keyboard navigation and accessibility

---

## Questions?

Refer to:
- Type definitions: `/src/types/index.ts`
- Utils: `/src/lib/utils.ts`
- Tailwind config: `/tailwind.config.js`
- shadcn/ui docs: https://ui.shadcn.com/
