# Drawma Component Quick Reference

## Import Statement
```tsx
import {
  // Layouts
  GameLayout,

  // Custom Components
  Timer,
  PlayerList,
  RoomCodeDisplay,
  AnswerCard,
  ScoreDisplay,
  PhaseIndicator,

  // Base Components
  Button,
  Input,
  Card, CardHeader, CardTitle, CardContent, CardFooter, CardDescription,
  Avatar, AvatarImage, AvatarFallback,
  Badge,
  Tabs, TabsList, TabsTrigger, TabsContent,
  Progress,
  Label,
} from '@/components'
```

## Component Props Cheat Sheet

### Timer
```tsx
<Timer
  seconds={45}              // required: time remaining
  totalSeconds={60}         // optional: for progress calculation
  warningThreshold={10}     // optional: when to show warning (default: 10)
/>
```

### PlayerList
```tsx
<PlayerList
  players={playerArray}     // required: Player[]
  currentDrawerId="id"      // optional: highlights drawer
  showScores={true}         // optional: show score badges (default: true)
/>
```

### RoomCodeDisplay
```tsx
<RoomCodeDisplay
  roomCode="ABC123"         // required: 6-char code
  showCopyButton={true}     // optional: show copy btn (default: true)
/>
```

### AnswerCard
```tsx
<AnswerCard
  answer={answerObj}        // required: Answer object
  selected={isSelected}     // required: boolean
  onClick={handleClick}     // required: () => void
  disabled={false}          // optional: disable interaction
/>
```

### ScoreDisplay
```tsx
<ScoreDisplay
  score={2500}              // required: current score
  delta={500}               // optional: score change (+X indicator)
  animate={true}            // optional: enable animation (default: true)
  label="Score"             // optional: label text (default: "Score")
/>
```

### PhaseIndicator
```tsx
<PhaseIndicator
  phase="drawing"           // required: GamePhase
  showLabel={true}          // optional: show text (default: true)
/>
```

### GameLayout
```tsx
<GameLayout
  phase="drawing"           // optional: for background gradient
  showHeader={true}         // optional: show header (default: true)
  showFooter={true}         // optional: show footer (default: true)
  header={<CustomHeader />} // optional: custom header content
  footer={<CustomFooter />} // optional: custom footer content
>
  {children}
</GameLayout>
```

## Common Patterns

### Full Game Screen
```tsx
<GameLayout
  phase="drawing"
  header={
    <div className="flex justify-between w-full">
      <RoomCodeDisplay roomCode="ABC123" />
      <PhaseIndicator phase="drawing" />
      <Timer seconds={60} />
    </div>
  }
>
  <PlayerList players={players} currentDrawerId={drawerId} />
  {/* Your game content */}
</GameLayout>
```

### Answer Selection Grid
```tsx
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
```

### Score with Indicator
```tsx
<ScoreDisplay
  score={player.score}
  delta={lastRoundPoints}  // Shows +X that fades out
  animate={true}
/>
```

## Type Imports
```tsx
import type {
  TimerProps,
  PlayerListProps,
  RoomCodeDisplayProps,
  AnswerCardProps,
  ScoreDisplayProps,
  PhaseIndicatorProps,
  GameLayoutProps,
} from '@/components'
```

## Files Created

### Component Files
- `/src/components/ui/timer.tsx`
- `/src/components/ui/player-list.tsx`
- `/src/components/ui/room-code-display.tsx`
- `/src/components/ui/answer-card.tsx`
- `/src/components/ui/score-display.tsx`
- `/src/components/ui/phase-indicator.tsx`
- `/src/components/layout/game-layout.tsx`

### Documentation
- `/src/components/README.md` - Full documentation
- `/src/components/ComponentShowcase.tsx` - Live demo
- `/COMPONENT_QUICK_REFERENCE.md` - This file

### Configuration
- `/components.json` - shadcn/ui config
- `/src/components/ui/index.ts` - UI barrel exports
- `/src/components/layout/index.ts` - Layout barrel exports
- `/src/components/index.ts` - Root barrel exports
