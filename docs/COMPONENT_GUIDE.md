# Component Usage Guide

**Project:** Drawma
**Purpose:** Reference guide for when and how to use each UI component
**Date:** October 27, 2025

## Introduction

This guide helps developers choose the right component for each use case, understand variants and props, and follow best practices. All components are built with shadcn/ui and customized for Drawma's playful aesthetic.


---

## Core Components

### Button

**Location:** `/src/components/ui/button.tsx`
**Purpose:** Primary interactive element for user actions

#### When to Use
- Triggering actions (submit, save, delete)
- Navigation (next page, go back)
- Toggle states (start/stop)

#### Variants

##### `default` (Primary)
**Use for:** Main call-to-action, primary user flow
```tsx
<Button variant="default">Create Game</Button>
```
- Purple background (`bg-primary`)
- White text
- Most prominent button on screen
- **Rule:** Only one primary button per section

##### `secondary`
**Use for:** Important alternative actions
```tsx
<Button variant="secondary">Join Game</Button>
```
- Yellow background (`bg-secondary`)
- Dark text
- Second most important action
- **Example:** "Join Game" next to "Create Game"

##### `outline`
**Use for:** Tertiary actions, less emphasis
```tsx
<Button variant="outline">Cancel</Button>
<Button variant="outline">Watch as Spectator</Button>
```
- Transparent background
- Border only
- Hover shows background
- **Use when:** Action is optional or less common

##### `ghost`
**Use for:** Subtle actions, icon buttons in toolbars
```tsx
<Button variant="ghost">
  <Settings className="w-5 h-5" />
</Button>
```
- No background, no border
- Hover shows subtle background
- **Use for:** Toolbar buttons, icon-only actions

##### `destructive`
**Use for:** Dangerous or irreversible actions
```tsx
<Button variant="destructive">Delete Room</Button>
<Button variant="destructive">Clear Canvas</Button>
```
- Red background (`bg-destructive`)
- White text
- **Use sparingly:** Reserve for truly destructive actions

##### `link`
**Use for:** Text-only links, less prominent navigation
```tsx
<Button variant="link">Learn More</Button>
```
- Looks like hyperlink
- Underline on hover
- **Avoid overuse:** Regular `<a>` tags are often better

#### Sizes

```tsx
// Large - Primary CTAs, important actions
<Button size="lg">Start Game</Button>
// Height: 44px (11 in Tailwind)

// Default - Standard actions
<Button size="default">Submit Answer</Button>
// Height: 40px

// Small - Compact buttons, settings toggles
<Button size="sm">60s</Button>
// Height: 36px

// Icon - Square button for icons
<Button size="icon"><Pencil /></Button>
// 40×40px square
```

#### Examples

```tsx
// Primary CTA with icon
<Button size="lg" className="w-full h-14">
  Create New Game
  <ArrowRight className="ml-2 w-5 h-5" />
</Button>

// Disabled state
<Button disabled>
  {isLoading ? 'Creating...' : 'Create Game'}
</Button>

// Icon-only button (MUST have aria-label)
<Button
  variant="ghost"
  size="icon"
  aria-label="Undo last stroke"
  onClick={onUndo}
>
  <Undo className="w-4 h-4" />
</Button>

// Button group (settings)
<div className="grid grid-cols-2 gap-2">
  <Button
    variant={rounds === 3 ? 'default' : 'outline'}
    size="sm"
    onClick={() => setRounds(3)}
  >
    3 Rounds
  </Button>
  <Button
    variant={rounds === 5 ? 'default' : 'outline'}
    size="sm"
    onClick={() => setRounds(5)}
  >
    5 Rounds
  </Button>
</div>
```

#### Best Practices

DO ✓
- Use `size="lg"` for primary CTAs
- Add icons to clarify action (arrow for navigation)
- Use `disabled` state during loading
- Add `aria-label` to icon-only buttons
- Use semantic variants (destructive for delete)

DON'T ✗
- Don't have multiple primary buttons in one section
- Don't use buttons for navigation (use link component)
- Don't forget loading states
- Don't use tiny buttons (<44px on mobile)


---

### Card

**Location:** `/src/components/ui/card.tsx`
**Purpose:** Container for related content, creates visual grouping

#### When to Use
- Grouping related information
- Creating distinct sections
- Interactive content containers
- Form sections

#### Components

```tsx
<Card>
  <CardHeader>
    <CardTitle>Title Here</CardTitle>
    <CardDescription>Optional subtitle</CardDescription>
  </CardHeader>
  <CardContent>
    Main content goes here
  </CardContent>
  <CardFooter>
    Actions or metadata
  </CardFooter>
</Card>
```

#### Usage Patterns

##### Standard Card
```tsx
<Card className="p-6 bg-white/90 backdrop-blur-sm shadow-xl">
  <h2 className="text-2xl font-display font-bold">Players</h2>
  <PlayerList />
</Card>
```
- Background: `bg-white/90` with blur
- Padding: `p-6` (24px)
- Shadow: `shadow-xl` for prominence

##### Hero Card (Landing Page)
```tsx
<Card className="p-8 bg-white/90 backdrop-blur-sm hover:shadow-2xl transition-shadow duration-300">
  <h2 className="text-3xl font-display font-bold">Create Game</h2>
  <p>Start a new game and invite your friends!</p>
  <Button size="lg">Create New Game</Button>
</Card>
```
- Larger padding: `p-8` (32px)
- Hover effect for interactivity
- Transition on shadow

##### Media Card (Canvas Container)
```tsx
<Card className="p-4 bg-white/90 backdrop-blur-sm shadow-2xl">
  <div className="aspect-video bg-white rounded-lg border-2 border-border">
    <DrawingCanvas />
  </div>
  <DrawingToolbar />
</Card>
```
- Smaller padding: `p-4` (16px) - canvas needs space
- Inner container for media

##### Accent Card (Highlight Info)
```tsx
<Card className="p-6 bg-gradient-to-br from-primary/10 to-accent/10 border-2 border-primary/20">
  <PhaseIndicator />
  <p>Important information here</p>
</Card>
```
- Gradient background for emphasis
- Colored border for extra prominence

##### Success/Error Card
```tsx
// Success
<Card className="p-6 bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-500">
  <CheckCircle className="w-6 h-6 text-green-500" />
  <p className="text-green-700">Guess Locked In!</p>
</Card>

// Error
<Card className="p-4 bg-red-50 border-2 border-red-500">
  <AlertCircle className="w-5 h-5 text-red-500" />
  <p className="text-red-700">Room not found</p>
</Card>
```

#### Best Practices

DO ✓
- Use `p-6` for standard cards
- Add backdrop-blur for frosted glass effect
- Use gradients sparingly for emphasis
- Group related content in single card

DON'T ✗
- Don't nest cards too deeply (max 2 levels)
- Don't mix padding sizes inconsistently
- Don't use cards for single small items
- Don't forget hover states on interactive cards


---

### Input

**Location:** `/src/components/ui/input.tsx`
**Purpose:** Text input fields for user data entry

#### When to Use
- Name entry
- Room code entry
- Search fields
- Any text input

#### Sizes

```tsx
// Large input (primary forms)
<Input className="h-14 text-lg" />
// Height: 56px, Text: 18px

// Default input
<Input />
// Height: 40px, Text: 16px
```

#### States

```tsx
// Normal
<Input placeholder="Enter text..." />

// Error state
<Input
  className="border-destructive focus-visible:ring-destructive"
  aria-invalid="true"
  aria-describedby="error-message"
/>
<p id="error-message" role="alert" className="text-sm text-destructive">
  Error message here
</p>

// Disabled
<Input disabled value="Cannot edit" />
```

#### Examples

```tsx
// Name input with label
<div className="space-y-2">
  <Label htmlFor="player-name">Your Name</Label>
  <Input
    id="player-name"
    type="text"
    placeholder="Enter your name..."
    value={name}
    onChange={(e) => setName(e.target.value)}
    maxLength={20}
  />
  <p className="text-xs text-muted-foreground">1-20 characters</p>
</div>

// Room code input (special styling)
<Input
  type="text"
  placeholder="ABC123"
  value={roomCode}
  onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
  className="h-14 text-lg text-center font-mono tracking-wider uppercase"
  maxLength={6}
/>

// Search input
<div className="relative">
  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
  <Input
    type="search"
    placeholder="Search players..."
    className="pl-10"
  />
</div>
```

#### Best Practices

DO ✓
- Always pair with `<Label>` (can be sr-only)
- Use `placeholder` for hints, not labels
- Add `aria-invalid` and `aria-describedby` for errors
- Use `maxLength` to prevent excessive input
- Make touch targets large (h-14 on mobile forms)

DON'T ✗
- Don't use placeholder as the only label
- Don't forget error states
- Don't make inputs too small (<40px height)
- Don't skip validation feedback


---

### Badge

**Location:** `/src/components/ui/badge.tsx`
**Purpose:** Small labels for status, tags, and metadata

#### Variants

```tsx
// Default (primary color)
<Badge>New</Badge>

// Secondary (yellow)
<Badge variant="secondary">3 Spectators</Badge>

// Outline (subtle)
<Badge variant="outline">Host</Badge>

// Destructive (red)
<Badge variant="destructive">Error</Badge>
```

#### Use Cases

##### Status Indicators
```tsx
<Badge variant="secondary" className="animate-pulse">
  Live
</Badge>

<Badge variant="outline">Spectator</Badge>

<Badge variant="outline" className="border-primary text-primary">
  Host
</Badge>
```

##### Scores
```tsx
<Badge className="text-lg font-bold px-4 py-1">
  {player.score}
</Badge>

// Leading player (gold)
<Badge className="bg-gradient-to-r from-yellow-400 to-orange-400 text-white">
  5000
</Badge>
```

##### Counts
```tsx
<Badge variant="secondary" className="px-4 py-2">
  {spectators.length} Spectators
</Badge>
```

##### Round/Phase Info
```tsx
<Badge variant="outline">
  Round {currentRound}/{settings.rounds}
</Badge>
```

#### Best Practices

DO ✓
- Use for supplementary information
- Use colors semantically (green=success, red=error)
- Use outline variant for less important info
- Keep text short (1-3 words)

DON'T ✗
- Don't use for primary actions (use Button)
- Don't overload with text
- Don't use too many variants in one view
- Don't forget sufficient contrast


---

### Timer

**Location:** `/src/components/ui/timer.tsx`
**Purpose:** Display countdown timer with visual feedback

#### Props

```tsx
interface TimerProps {
  seconds: number              // Current time remaining
  totalSeconds?: number        // Total duration (for progress bar)
  warningThreshold?: number    // When to show warning (default: 10)
}
```

#### Usage

```tsx
// Basic timer
<Timer seconds={timer} totalSeconds={90} />

// Custom warning threshold
<Timer
  seconds={timer}
  totalSeconds={60}
  warningThreshold={5}
/>
```

#### Features

- **Progress bar:** Shows time visually
- **Warning state:** Pulses and turns red at threshold
- **Sound:** Plays warning sound (if enabled)
- **Accessible:** Uses aria-live for screen readers

#### Best Practices

DO ✓
- Place in header for visibility
- Use warning threshold (10s default is good)
- Show total time for context
- Use in all timed phases

DON'T ✗
- Don't hide timer during countdown
- Don't forget to sync with game state
- Don't use without warning feedback


---

### PlayerList

**Location:** `/src/components/ui/player-list.tsx`
**Purpose:** Grid display of player avatars with scores and status

#### Props

```tsx
interface PlayerListProps {
  players: Player[]
  currentDrawerId?: string     // Highlight active drawer
  showScores?: boolean         // Show/hide score badges
  className?: string
}
```

#### Usage

```tsx
// Lobby (no scores)
<PlayerList
  players={connectedPlayers}
  showScores={false}
/>

// During game (with scores and drawer)
<PlayerList
  players={players}
  currentDrawerId={currentDrawerId}
  showScores={true}
/>

// Custom grid
<PlayerList
  players={spectators}
  showScores={false}
  className="grid-cols-4 gap-2"
/>
```

#### Features

- **Responsive grid:** 3-6 columns based on screen size
- **Drawer highlight:** Animates current drawer
- **Leading player crown:** Shows leader
- **Connection status:** Green/gray dot
- **Host badge:** Identifies room host
- **Spectator badge:** Labels spectators

#### Best Practices

DO ✓
- Use in Lobby, Drawing phase (waiting view), Recap
- Show scores during gameplay
- Hide scores in lobby
- Highlight current drawer

DON'T ✗
- Don't show spectators mixed with players
- Don't forget to filter connected players
- Don't use with fewer than 3 players (looks empty)


---

### AnswerCard

**Location:** `/src/components/ui/answer-card.tsx`
**Purpose:** Selectable card for multiple choice answers

#### Props

```tsx
interface AnswerCardProps {
  answer: Answer              // { id, text, isCorrect, submittedBy }
  selected: boolean           // Is this card selected?
  onClick: () => void         // Selection handler
  disabled?: boolean          // Prevent interaction
}
```

#### Usage

```tsx
// Guessing phase
{answers.map(answer => (
  <AnswerCard
    key={answer.id}
    answer={answer}
    selected={selectedAnswerId === answer.id}
    onClick={() => handleSelectAnswer(answer.id)}
    disabled={hasGuessed}
  />
))}
```

#### Visual States

- **Unselected:** White background, subtle border
- **Hover:** Scale up slightly, shadow increases
- **Selected:** Purple gradient, checkmark, bold border
- **Disabled:** Muted colors, no interaction

#### Features

- **Keyboard accessible:** Tab + Enter/Space to select
- **Touch optimized:** Large target (min 80px height)
- **Animated feedback:** Spring animations on interaction
- **Sound:** Plays click sound on selection

#### Best Practices

DO ✓
- Use in grid layout (1-3 columns based on screen)
- Disable after selection (locked choice)
- Show visual feedback immediately
- Use in Guessing Phase only

DON'T ✗
- Don't allow re-selection after locking
- Don't make cards too small (<80px height)
- Don't forget disabled state
- Don't skip keyboard support


---

### DrawingCanvas

**Location:** `/src/features/draw/DrawingCanvas.tsx`
**Purpose:** Interactive canvas for drawing

#### Props

```tsx
interface DrawingCanvasProps {
  color: string                    // Brush color
  brushSize: number                // Brush thickness
  onStrokeComplete: (stroke: Stroke) => void
}
```

#### Usage

```tsx
// Drawer view
<div className="aspect-video w-full bg-white rounded-lg border-2">
  <DrawingCanvas
    color={playerColor}
    brushSize={brushSize}
    onStrokeComplete={handleStrokeComplete}
  />
</div>

// With toolbar
<Card className="p-4">
  <div className="aspect-video bg-white rounded-lg border-2">
    <DrawingCanvas {...props} />
  </div>
  <DrawingToolbar {...toolbarProps} />
</Card>
```

#### Features

- **Touch/mouse drawing:** Works on all devices
- **Smooth strokes:** Interpolates points for quality
- **Responsive:** Scales to container (uses aspect-ratio)
- **Real-time sync:** Emits strokes for synchronization

#### Best Practices

DO ✓
- Wrap in aspect-ratio container (aspect-video)
- Use white background for canvas
- Pair with DrawingToolbar
- Handle onStrokeComplete for saving

DON'T ✗
- Don't use fixed canvas size
- Don't forget undo/clear functionality
- Don't allow drawing when not drawer's turn
- Don't skip real-time sync implementation


---

### DrawingViewer

**Location:** `/src/features/draw/DrawingViewer.tsx`
**Purpose:** Read-only display of completed or in-progress drawings

#### Props

```tsx
interface DrawingViewerProps {
  strokes: Stroke[]              // Array of stroke data
}
```

#### Usage

```tsx
// Waiting view (live drawing)
<Card className="p-4">
  <div className="aspect-video bg-white rounded-lg border-2">
    <DrawingViewer strokes={strokes} />
  </div>
</Card>

// Guessing phase (completed drawing)
<div className="aspect-video bg-white rounded-lg border-2">
  <DrawingViewer strokes={strokes} />
</div>

// Recap phase
<DrawingViewer strokes={strokes} />
```

#### Features

- **Real-time rendering:** Updates as strokes arrive
- **Smooth playback:** Renders existing strokes instantly
- **Responsive:** Scales to container size
- **Performance:** Optimized for many strokes

#### Best Practices

DO ✓
- Use same aspect ratio as DrawingCanvas
- Show in waiting view for live feedback
- Display in guessing/recap phases
- Use white background for consistency

DON'T ✗
- Don't allow interaction (read-only)
- Don't mix with editable canvas
- Don't forget loading state for empty strokes


---

## Layout Components

### GameLayout

**Location:** `/src/components/layout/GameLayout.tsx`
**Purpose:** Consistent page wrapper with max-width and padding

#### Props

```tsx
interface GameLayoutProps {
  children: React.ReactNode
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl'
  centerContent?: boolean
  header?: React.ReactNode
}
```

#### Usage

```tsx
// Full-width game screens
<GameLayout maxWidth="2xl">
  <div className="space-y-8">
    <h1>Page Title</h1>
    {content}
  </div>
</GameLayout>

// Centered hero content
<GameLayout maxWidth="2xl" centerContent>
  <HeroSection />
</GameLayout>

// With header
<GameLayout
  maxWidth="2xl"
  header={
    <div className="flex items-center justify-between">
      <RoomCodeDisplay roomCode={roomCode} />
      <Timer seconds={timer} totalSeconds={90} />
    </div>
  }
>
  {mainContent}
</GameLayout>
```

#### Best Practices

DO ✓
- Use on all game screens
- Use `2xl` max-width for most screens
- Use `centerContent` for landing/hero pages
- Include header for room code + timer

DON'T ✗
- Don't use outside game screens
- Don't nest GameLayout components
- Don't override max-width inconsistently


---

## Special Components

### PhaseIndicator

**Location:** `/src/components/ui/phase-indicator.tsx`
**Purpose:** Show current game phase

```tsx
<PhaseIndicator phase="lobby" />
<PhaseIndicator phase="drawing" />
<PhaseIndicator phase="submitting" />
<PhaseIndicator phase="guessing" />
<PhaseIndicator phase="recap" />
```

### RoomCodeDisplay

**Location:** `/src/components/ui/room-code-display.tsx`
**Purpose:** Display and copy room code

```tsx
<RoomCodeDisplay roomCode="ABC123" />
```

**Features:**
- Large, readable code
- Copy-to-clipboard button
- Visual feedback on copy

### ScoreDisplay

**Location:** `/src/components/ui/score-display.tsx`
**Purpose:** Animated score counter

```tsx
<ScoreDisplay score={player.score} />
```

**Features:**
- Count-up animation
- Pulsing on change
- Large, readable numbers


---

## Animation Components

### Using Framer Motion

All interactive components should use Framer Motion for smooth, playful animations.

#### Simple Animation

```tsx
import { motion } from 'framer-motion'

<motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.3 }}
>
  Content
</motion.div>
```

#### Interactive Animation

```tsx
<motion.button
  whileHover={{ scale: 1.05 }}
  whileTap={{ scale: 0.95 }}
  transition={{ type: 'spring', stiffness: 400, damping: 17 }}
>
  Click me
</motion.button>
```

#### Stagger Children

```tsx
<motion.div
  variants={{
    animate: {
      transition: { staggerChildren: 0.1 }
    }
  }}
  initial="initial"
  animate="animate"
>
  {items.map(item => (
    <motion.div
      key={item.id}
      variants={{
        initial: { opacity: 0, y: 20 },
        animate: { opacity: 1, y: 0 }
      }}
    >
      {item.content}
    </motion.div>
  ))}
</motion.div>
```


---

## Component Decision Tree

**Need user action?**
- Yes → Button
- No → Continue

**Displaying text input?**
- Yes → Input (with Label)
- No → Continue

**Grouping related content?**
- Yes → Card
- No → Continue

**Showing players?**
- Yes → PlayerList
- No → Continue

**Multiple choice selection?**
- Yes → AnswerCard
- No → Continue

**Drawing/viewing drawings?**
- Drawing → DrawingCanvas + DrawingToolbar
- Viewing → DrawingViewer

**Status or metadata?**
- Small label → Badge
- Timer → Timer component
- Phase → PhaseIndicator
- Room code → RoomCodeDisplay
- Score → ScoreDisplay


---

## Common Patterns

### Form Pattern

```tsx
<Card className="p-6">
  <div className="space-y-6">
    <div className="space-y-2">
      <Label htmlFor="name">Your Name</Label>
      <Input
        id="name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Enter name..."
      />
    </div>

    <Button size="lg" className="w-full">
      Submit
    </Button>
  </div>
</Card>
```

### Grid Pattern

```tsx
<div className="grid md:grid-cols-3 gap-6">
  {items.map(item => (
    <Card key={item.id} className="p-6">
      <h3>{item.title}</h3>
      <p>{item.description}</p>
    </Card>
  ))}
</div>
```

### Hero Pattern

```tsx
<GameLayout maxWidth="2xl" centerContent>
  <div className="space-y-12">
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="text-center"
    >
      <h1 className="text-7xl md:text-9xl font-bold font-display">
        Title
      </h1>
      <p className="text-2xl text-gray-700">
        Subtitle
      </p>
    </motion.div>

    <div className="grid md:grid-cols-3 gap-6">
      <Card>...</Card>
      <Card>...</Card>
      <Card>...</Card>
    </div>
  </div>
</GameLayout>
```


---

## Quick Reference

| Need | Component | Variant |
|------|-----------|---------|
| Main action | Button | `variant="default"` |
| Secondary action | Button | `variant="secondary"` |
| Cancel/back | Button | `variant="outline"` |
| Delete/clear | Button | `variant="destructive"` |
| Text input | Input | - |
| Content group | Card | - |
| Status label | Badge | `variant="secondary"` |
| Player grid | PlayerList | `showScores` prop |
| Answer selection | AnswerCard | - |
| Drawing | DrawingCanvas | + DrawingToolbar |
| View drawing | DrawingViewer | - |
| Countdown | Timer | - |

---

## Resources

- [shadcn/ui Documentation](https://ui.shadcn.com)
- [Radix UI Primitives](https://radix-ui.com)
- [Framer Motion Docs](https://www.framer.com/motion/)
- [Design System](/docs/DESIGN_SYSTEM.md)
