# Drawma Component Architecture

## Component Hierarchy & Dependencies

```
┌─────────────────────────────────────────────────────────────────┐
│                         @/components                             │
│                     (Root Barrel Export)                         │
└────────────┬────────────────────────────────────────────────────┘
             │
    ┌────────┴────────┐
    │                 │
    ▼                 ▼
┌────────┐      ┌──────────┐
│   ui/  │      │ layout/  │
└───┬────┘      └────┬─────┘
    │                │
    │                └──► GameLayout
    │
    ├──► Base Components (shadcn/ui)
    │    ├─ Button
    │    ├─ Input
    │    ├─ Card (+ Header, Title, Content, Footer, Description)
    │    ├─ Avatar (+ Image, Fallback)
    │    ├─ Badge
    │    ├─ Tabs (+ List, Trigger, Content)
    │    ├─ Progress (extended)
    │    └─ Label
    │
    └──► Custom Game Components
         ├─ Timer
         ├─ PlayerList
         ├─ RoomCodeDisplay
         ├─ AnswerCard
         ├─ ScoreDisplay
         └─ PhaseIndicator
```

## Component Dependencies

### Timer
```
Timer
├─ Progress (base component)
├─ Clock (lucide-react)
├─ formatTime (utils)
└─ framer-motion
```

### PlayerList
```
PlayerList
├─ Avatar (base component)
├─ Badge (base component)
├─ Crown, Pencil (lucide-react)
├─ Player (type)
└─ framer-motion
```

### RoomCodeDisplay
```
RoomCodeDisplay
├─ Button (base component)
├─ Copy, Check (lucide-react)
└─ framer-motion
```

### AnswerCard
```
AnswerCard
├─ Card (base component)
├─ Check (lucide-react)
├─ Answer (type)
└─ framer-motion
```

### ScoreDisplay
```
ScoreDisplay
├─ TrendingUp (lucide-react)
└─ framer-motion (with spring physics)
```

### PhaseIndicator
```
PhaseIndicator
├─ Badge (base component)
├─ Icons: Users, Pencil, Keyboard, Lightbulb, Trophy, Crown (lucide-react)
├─ GamePhase (type)
└─ framer-motion
```

### GameLayout
```
GameLayout
├─ GamePhase (type)
└─ framer-motion
```

## Data Flow

```
Zustand Stores ──► Feature Components ──► UI Components
     │                    │                     │
     │                    │                     ├─ Timer
     │                    │                     ├─ PlayerList
     │                    │                     ├─ RoomCodeDisplay
     │                    │                     ├─ AnswerCard
     │                    │                     ├─ ScoreDisplay
     │                    │                     └─ PhaseIndicator
     │                    │
     │                    └─ Wrapped in GameLayout
     │
     └─ gameStore (phase, timer, roomCode)
        playerStore (players, scores)
        drawingStore (strokes)
        submissionStore (answers)
```

## Usage Pattern by Game Phase

### Lobby Phase
```tsx
<GameLayout phase="lobby">
  <RoomCodeDisplay roomCode={code} />
  <PlayerList players={players} showScores={false} />
  <Button onClick={startGame}>Start Game</Button>
</GameLayout>
```

### Drawing Phase
```tsx
<GameLayout
  phase="drawing"
  header={
    <>
      <PhaseIndicator phase="drawing" />
      <Timer seconds={timeLeft} totalSeconds={90} />
    </>
  }
>
  <PlayerList players={players} currentDrawerId={drawer} />
  <Canvas />
</GameLayout>
```

### Submitting Phase
```tsx
<GameLayout
  phase="submitting"
  header={
    <>
      <PhaseIndicator phase="submitting" />
      <Timer seconds={timeLeft} totalSeconds={45} />
    </>
  }
>
  <p>Drawing: {drawing}</p>
  <Input placeholder="Enter a fake answer..." />
</GameLayout>
```

### Guessing Phase
```tsx
<GameLayout
  phase="guessing"
  header={
    <>
      <PhaseIndicator phase="guessing" />
      <Timer seconds={timeLeft} totalSeconds={45} />
    </>
  }
>
  <p>Drawing: {drawing}</p>
  <div className="grid grid-cols-2 gap-4">
    {answers.map(answer => (
      <AnswerCard
        answer={answer}
        selected={selected === answer.id}
        onClick={() => setSelected(answer.id)}
      />
    ))}
  </div>
</GameLayout>
```

### Recap Phase
```tsx
<GameLayout phase="recap">
  <ScoreDisplay
    score={myScore}
    delta={roundPoints}
    animate={true}
  />
  <PlayerList players={players} showScores={true} />
  <Button onClick={nextRound}>Next Round</Button>
</GameLayout>
```

### Final Phase
```tsx
<GameLayout phase="final">
  <PhaseIndicator phase="final" />
  <PlayerList players={players} showScores={true} />
  <div className="text-center">
    <Trophy className="w-24 h-24 mx-auto" />
    <h1>{winner.name} wins!</h1>
  </div>
</GameLayout>
```

## Styling System

### Color Tokens (CSS Variables)
All components use semantic color tokens:
- `primary` - Main brand color
- `secondary` - Secondary actions
- `accent` - Highlights
- `destructive` - Warnings/errors
- `muted` - Subtle backgrounds
- `foreground` - Text
- `background` - Page background

### Responsive Breakpoints
```tsx
sm:  640px  // Small tablets
md:  768px  // Tablets
lg:  1024px // Desktops
xl:  1280px // Large desktops
```

### Typography Scale
```tsx
font-display  // Fredoka (headings, playful text)
font-sans     // Inter (body, UI text)
```

### Animation Timing
```tsx
duration-150  // 150ms - Quick state changes
duration-300  // 300ms - Standard transitions
duration-500  // 500ms - Slower, emphasized changes
duration-1000 // 1000ms - Background gradients
```

## Testing Components

### Manual Testing Checklist
- [ ] Mobile (< 640px): Test touch targets, scrolling
- [ ] Tablet (640-1024px): Test grid layouts
- [ ] Desktop (> 1024px): Test spacing, max-widths
- [ ] Keyboard navigation: Tab through interactive elements
- [ ] Screen reader: Verify ARIA labels read correctly
- [ ] Animations: Test with `prefers-reduced-motion`

### Component Showcase
View all components in action:
```tsx
import { ComponentShowcase } from '@/components/ComponentShowcase'

function App() {
  return <ComponentShowcase />
}
```

## File Locations Reference

```
/Users/bobgibilaro/dev/drawma/
├── src/
│   ├── components/
│   │   ├── ui/
│   │   │   ├── timer.tsx
│   │   │   ├── player-list.tsx
│   │   │   ├── room-code-display.tsx
│   │   │   ├── answer-card.tsx
│   │   │   ├── score-display.tsx
│   │   │   ├── phase-indicator.tsx
│   │   │   ├── button.tsx
│   │   │   ├── input.tsx
│   │   │   ├── card.tsx
│   │   │   ├── avatar.tsx
│   │   │   ├── badge.tsx
│   │   │   ├── tabs.tsx
│   │   │   ├── progress.tsx
│   │   │   ├── label.tsx
│   │   │   └── index.ts
│   │   ├── layout/
│   │   │   ├── game-layout.tsx
│   │   │   └── index.ts
│   │   ├── index.ts
│   │   ├── README.md
│   │   └── ComponentShowcase.tsx
│   ├── types/
│   │   └── index.ts
│   └── lib/
│       └── utils.ts
├── components.json
├── COMPONENT_QUICK_REFERENCE.md
└── COMPONENT_ARCHITECTURE.md (this file)
```

## Next Integration Steps

1. **Import in Feature Screens**
   ```tsx
   // In /src/features/lobby/LobbyScreen.tsx
   import { GameLayout, RoomCodeDisplay, PlayerList } from '@/components'
   ```

2. **Connect to Zustand Stores**
   ```tsx
   import { useGameStore } from '@/stores/gameStore'
   const phase = useGameStore(state => state.phase)
   ```

3. **Add Real-Time Updates**
   ```tsx
   // Components automatically re-render when store data changes
   // No additional subscription needed
   ```

4. **Test and Iterate**
   - Start with ComponentShowcase
   - Build one game phase at a time
   - Test on multiple devices/screen sizes

---

The component library is complete and production-ready!
