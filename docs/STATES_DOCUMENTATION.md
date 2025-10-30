# Loading, Error, and Empty States Documentation

**Project:** Drawma
**Purpose:** Comprehensive guide for handling loading, error, and empty states
**Date:** October 27, 2025

## Philosophy

Every state of the application should be **designed intentionally**. Users should never see spinners without context, errors without solutions, or empty screens without guidance.

### Core Principles

1. **Always show something**: Never leave users staring at blank screens
2. **Provide context**: Explain what's happening and why
3. **Offer solutions**: Give users a path forward
4. **Be friendly**: Use encouraging, not technical language
5. **Maintain personality**: Even errors can be playful


---

## Loading States

### When to Show Loading States

**Always show loading when:**
- Creating a game (3-5 seconds)
- Joining a game (2-4 seconds)
- Starting a game (1-2 seconds)
- Submitting answer (1-2 seconds)
- Fetching prompts (2-3 seconds)
- Loading player data (1-3 seconds)
- Any operation > 300ms

**Don't show loading for:**
- Instant UI updates (<100ms)
- Optimistic updates (update UI immediately, sync in background)
- Canvas stroke rendering (should feel instant)

### Loading State Patterns

#### 1. Button Loading State

**Use when:** Button action triggers async operation

```tsx
// Pattern 1: Disabled with text change
<Button disabled={isLoading}>
  {isLoading ? 'Creating...' : 'Create Game'}
</Button>

// Pattern 2: With spinner
<Button disabled={isLoading}>
  {isLoading && <Spinner className="mr-2 w-4 h-4" />}
  {isLoading ? 'Joining...' : 'Join Game'}
</Button>

// Pattern 3: With icon replacement
<Button disabled={isSubmitting}>
  {isSubmitting ? (
    <>
      <Spinner className="w-5 h-5" />
      Submitting...
    </>
  ) : (
    <>
      Submit Answer
      <ArrowRight className="ml-2 w-5 h-5" />
    </>
  )}
</Button>
```

**Examples Needed:**

1. **Landing Page - Create Game Button**
   ```tsx
   const [isCreating, setIsCreating] = useState(false)

   <Button
     size="lg"
     onClick={handleCreateGame}
     disabled={isCreating}
   >
     {isCreating ? (
       <>
         <Spinner className="mr-2" />
         Creating...
       </>
     ) : (
       <>
         Create New Game
         <ArrowRight className="ml-2 w-5 h-5" />
       </>
     )}
   </Button>
   ```

2. **Landing Page - Join Game Button**
   ```tsx
   <Button
     size="lg"
     onClick={handleJoinGame}
     disabled={isJoining || roomCode.length !== 6}
   >
     {isJoining ? 'Joining...' : 'Join Game'}
   </Button>
   ```

3. **Lobby - Start Game Button**
   ```tsx
   <Button
     size="lg"
     onClick={handleStartGame}
     disabled={!canStart || isStarting}
   >
     {isStarting ? 'Starting...' : 'Start Game'}
   </Button>
   ```

4. **Avatar Creation - Ready Button**
   ```tsx
   <Button
     size="lg"
     onClick={handleReady}
     disabled={isSubmitting || !isValid}
   >
     {isSubmitting ? 'Saving...' : 'Ready to Play'}
   </Button>
   ```

#### 2. Full-Screen Loading

**Use when:** Loading entire screen or major section

```tsx
// Pattern: Centered spinner with message
<div className="flex flex-col items-center justify-center min-h-screen space-y-4">
  <Spinner className="w-12 h-12 text-primary" />
  <p className="text-lg font-display text-muted-foreground">
    Loading game...
  </p>
</div>
```

**Examples Needed:**

1. **Initial Game Load**
   ```tsx
   {isLoadingGame ? (
     <div className="flex flex-col items-center justify-center min-h-screen space-y-4">
       <motion.div
         animate={{ rotate: 360 }}
         transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
       >
         <Loader2 className="w-12 h-12 text-primary" />
       </motion.div>
       <div className="text-center space-y-2">
         <p className="text-xl font-display font-semibold">
           Loading game...
         </p>
         <p className="text-sm text-muted-foreground">
           Getting everything ready!
         </p>
       </div>
     </div>
   ) : (
     <GameContent />
   )}
   ```

2. **Joining Room**
   ```tsx
   <GameLayout centerContent>
     <Card className="p-8">
       <div className="flex flex-col items-center space-y-6">
         <Spinner className="w-16 h-16 text-primary" />
         <div className="text-center space-y-2">
           <h2 className="text-2xl font-display font-bold">
             Joining Room {roomCode}
           </h2>
           <p className="text-gray-600">
             Just a moment...
           </p>
         </div>
       </div>
     </Card>
   </GameLayout>
   ```

#### 3. Skeleton Loading

**Use when:** Loading list/grid content (better than spinners for content)

```tsx
// Skeleton card
function AnswerCardSkeleton() {
  return (
    <Card className="p-6 animate-pulse">
      <div className="h-4 bg-muted rounded w-3/4"></div>
    </Card>
  )
}

// Use in grid
<div className="grid md:grid-cols-3 gap-4">
  {isLoading ? (
    <>
      <AnswerCardSkeleton />
      <AnswerCardSkeleton />
      <AnswerCardSkeleton />
    </>
  ) : (
    answers.map(answer => <AnswerCard key={answer.id} {...answer} />)
  )}
</div>
```

**Examples Needed:**

1. **PlayerListSkeleton**
   ```tsx
   function PlayerListSkeleton() {
     return (
       <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-4">
         {Array.from({ length: 6 }).map((_, i) => (
           <div key={i} className="flex flex-col items-center gap-2 animate-pulse">
             <div className="w-16 h-16 rounded-full bg-muted"></div>
             <div className="h-3 w-12 bg-muted rounded"></div>
             <div className="h-5 w-10 bg-muted rounded-full"></div>
           </div>
         ))}
       </div>
     )
   }

   // Usage in Lobby
   {isLoadingPlayers ? (
     <PlayerListSkeleton />
   ) : (
     <PlayerList players={players} />
   )}
   ```

2. **AnswerCardSkeleton**
   ```tsx
   function AnswerCardSkeleton() {
     return (
       <Card className="p-6 min-h-[80px] animate-pulse">
         <div className="space-y-2">
           <div className="h-4 bg-muted rounded w-3/4"></div>
           <div className="h-4 bg-muted rounded w-1/2"></div>
         </div>
       </Card>
     )
   }

   // Usage in Guessing Phase
   <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
     {isLoadingAnswers ? (
       <>
         {Array.from({ length: 6 }).map((_, i) => (
           <AnswerCardSkeleton key={i} />
         ))}
       </>
     ) : (
       answers.map(answer => <AnswerCard key={answer.id} {...answer} />)
     )}
   </div>
   ```

3. **DrawingSkeleton**
   ```tsx
   function DrawingSkeleton() {
     return (
       <Card className="p-4">
         <div className="aspect-video bg-muted animate-pulse rounded-lg"></div>
       </Card>
     )
   }

   // Usage
   {isLoadingDrawing ? (
     <DrawingSkeleton />
   ) : (
     <DrawingViewer strokes={strokes} />
   )}
   ```

#### 4. Inline Loading

**Use when:** Loading small UI sections or inline content

```tsx
// Small spinner next to text
<div className="flex items-center gap-2">
  <Spinner className="w-4 h-4" />
  <span className="text-sm text-muted-foreground">Loading...</span>
</div>

// Progress indicator
<div className="space-y-2">
  <div className="flex items-center justify-between text-sm">
    <span>Uploading avatar...</span>
    <span className="text-muted-foreground">{progress}%</span>
  </div>
  <Progress value={progress} />
</div>
```

#### 5. Optimistic Updates

**Use when:** Want to feel instant but need to sync with server

```tsx
// Example: Submitting answer
const handleSubmitAnswer = async (answerId: string) => {
  // 1. Immediately update UI (optimistic)
  setSelectedAnswerId(answerId)
  setHasGuessed(true)

  // 2. Sync to server in background
  try {
    await firebaseService.submitGuess(roomCode, playerId, answerId)
  } catch (error) {
    // 3. Revert if failed
    setSelectedAnswerId(null)
    setHasGuessed(false)
    showError('Failed to submit guess. Please try again.')
  }
}
```

### Loading Component Implementation

**Create: `/src/components/ui/loading-spinner.tsx`** (Already exists, verify it matches this)

```tsx
import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface SpinnerProps {
  className?: string
  size?: 'sm' | 'md' | 'lg'
}

const sizeClasses = {
  sm: 'w-4 h-4',
  md: 'w-6 h-6',
  lg: 'w-8 h-8',
}

export function Spinner({ className, size = 'md' }: SpinnerProps) {
  return (
    <Loader2
      className={cn('animate-spin text-muted-foreground', sizeClasses[size], className)}
    />
  )
}
```


---

## Error States

### Error Categories

1. **User Errors** - Invalid input, wrong room code, etc.
2. **Network Errors** - Connection lost, timeout, etc.
3. **Server Errors** - Room full, game already started, etc.
4. **Validation Errors** - Form validation failures

### Error Message Tone

**DON'T ✗**
- "Error: INVALID_ROOM_CODE"
- "Failed to connect to Firebase"
- "TypeError: Cannot read property 'id' of undefined"
- "Error 404: Room not found"

**DO ✓**
- "Hmm, we couldn't find that room. Double-check the code?"
- "Oops! Lost connection. Trying to reconnect..."
- "This room is full (30 players max). Want to watch as a spectator?"
- "Make sure your room code is 6 characters (e.g., ABC123)"

### Error State Patterns

#### 1. Inline Form Errors

**Use when:** Form field validation fails

```tsx
// Error below input
<div className="space-y-2">
  <Label htmlFor="room-code">Room Code</Label>
  <Input
    id="room-code"
    value={roomCode}
    onChange={handleChange}
    className={cn(error && 'border-destructive focus-visible:ring-destructive')}
    aria-invalid={!!error}
    aria-describedby={error ? 'room-code-error' : undefined}
  />
  {error && (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-center gap-2 text-sm text-destructive"
      id="room-code-error"
      role="alert"
    >
      <AlertCircle className="w-4 h-4" />
      <span>{error}</span>
    </motion.div>
  )}
</div>
```

**Examples Needed:**

1. **Landing Page - Invalid Room Code**
   ```tsx
   // State
   const [roomCode, setRoomCode] = useState('')
   const [error, setError] = useState('')

   // Validation
   const validateRoomCode = (code: string) => {
     if (code.length !== 6) {
       setError('Room code must be 6 characters')
       return false
     }
     if (!/^[A-Z0-9]{6}$/.test(code)) {
       setError('Use only letters and numbers')
       return false
     }
     setError('')
     return true
   }

   // UI
   <Input
     value={roomCode}
     onChange={(e) => {
       setRoomCode(e.target.value.toUpperCase())
       if (error) validateRoomCode(e.target.value)
     }}
     className={cn(error && 'border-destructive')}
   />
   {error && (
     <p className="text-sm text-destructive flex items-center gap-2">
       <AlertCircle className="w-4 h-4" />
       {error}
     </p>
   )}
   ```

2. **Avatar Creation - Name Validation**
   ```tsx
   // Errors
   const errors = {
     tooShort: 'Name must be at least 1 character',
     tooLong: 'Name must be 20 characters or less',
     required: 'Please enter your name',
   }

   // Validation
   const validateName = (value: string) => {
     const trimmed = value.trim()
     if (trimmed.length === 0) return errors.required
     if (trimmed.length > 20) return errors.tooLong
     return ''
   }

   // UI with error
   <Input
     value={name}
     onChange={handleChange}
     className={cn(nameError && 'border-destructive')}
     aria-invalid={!!nameError}
   />
   {nameError && (
     <p className="text-sm text-destructive">{nameError}</p>
   )}
   ```

#### 2. Banner/Alert Errors

**Use when:** Need to show error prominently but not block entire screen

```tsx
// Error banner at top of screen
{error && (
  <motion.div
    initial={{ opacity: 0, y: -20 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -20 }}
  >
    <Card className="p-4 bg-red-50 border-2 border-red-500">
      <div className="flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
        <div className="flex-1">
          <p className="font-semibold text-red-700">Connection Lost</p>
          <p className="text-sm text-red-600">
            Trying to reconnect... This may take a moment.
          </p>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setError(null)}
          aria-label="Dismiss error"
        >
          <X className="w-4 h-4" />
        </Button>
      </div>
    </Card>
  </motion.div>
)}
```

**Examples Needed:**

1. **Network Connection Lost**
   ```tsx
   {isOffline && (
     <motion.div
       initial={{ y: -100 }}
       animate={{ y: 0 }}
       className="fixed top-4 left-4 right-4 z-50"
     >
       <Card className="p-4 bg-yellow-50 border-2 border-yellow-500">
         <div className="flex items-center gap-3">
           <WifiOff className="w-5 h-5 text-yellow-600" />
           <div>
             <p className="font-semibold text-yellow-800">No internet connection</p>
             <p className="text-sm text-yellow-700">
               Reconnecting automatically...
             </p>
           </div>
         </div>
       </Card>
     </motion.div>
   )}
   ```

2. **Room Full Error**
   ```tsx
   {error?.type === 'ROOM_FULL' && (
     <Card className="p-6 bg-orange-50 border-2 border-orange-500">
       <div className="space-y-4">
         <div className="flex items-start gap-3">
           <Users className="w-6 h-6 text-orange-600 flex-shrink-0" />
           <div>
             <h3 className="font-display font-bold text-orange-800">
               Room Full
             </h3>
             <p className="text-sm text-orange-700 mt-1">
               This room has 30 players already. Want to join as a spectator instead?
             </p>
           </div>
         </div>
         <div className="flex gap-3">
           <Button
             variant="outline"
             onClick={handleWatchAsSpectator}
           >
             Watch as Spectator
           </Button>
           <Button
             variant="ghost"
             onClick={handleCancel}
           >
             Go Back
           </Button>
         </div>
       </div>
     </Card>
   )}
   ```

#### 3. Full-Screen Errors

**Use when:** Error prevents using the app (room not found, unauthorized, etc.)

```tsx
<GameLayout centerContent>
  <Card className="p-8 max-w-md">
    <div className="flex flex-col items-center space-y-6 text-center">
      <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center">
        <AlertCircle className="w-8 h-8 text-red-500" />
      </div>

      <div className="space-y-2">
        <h2 className="text-2xl font-display font-bold text-foreground">
          Room Not Found
        </h2>
        <p className="text-gray-600">
          Hmm, we couldn't find that room. The code might be wrong or the room may have ended.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 w-full">
        <Button
          variant="outline"
          className="flex-1"
          onClick={handleTryAgain}
        >
          Try Again
        </Button>
        <Button
          className="flex-1"
          onClick={handleGoHome}
        >
          Go Home
        </Button>
      </div>
    </div>
  </Card>
</GameLayout>
```

**Examples Needed:**

1. **Room Not Found**
   ```tsx
   function RoomNotFound({ roomCode, onGoHome, onTryAgain }) {
     return (
       <GameLayout centerContent>
         <Card className="p-8 max-w-md">
           <div className="flex flex-col items-center space-y-6 text-center">
             <div className="w-20 h-20 rounded-full bg-red-100 flex items-center justify-center">
               <Search className="w-10 h-10 text-red-500" />
             </div>

             <div className="space-y-2">
               <h2 className="text-3xl font-display font-bold">
                 Room Not Found
               </h2>
               <p className="text-gray-600">
                 We couldn't find room <code className="font-mono font-bold">{roomCode}</code>.
                 Double-check the code or ask the host for a new one.
               </p>
             </div>

             <div className="flex flex-col w-full gap-3">
               <Button size="lg" onClick={onTryAgain}>
                 Try Different Code
               </Button>
               <Button variant="outline" onClick={onGoHome}>
                 Go to Home
               </Button>
             </div>
           </div>
         </Card>
       </GameLayout>
     )
   }
   ```

2. **Session Expired**
   ```tsx
   function SessionExpired({ onReturnHome }) {
     return (
       <GameLayout centerContent>
         <Card className="p-8 max-w-md">
           <div className="flex flex-col items-center space-y-6 text-center">
             <div className="w-20 h-20 rounded-full bg-orange-100 flex items-center justify-center">
               <Clock className="w-10 h-10 text-orange-500" />
             </div>

             <div className="space-y-2">
               <h2 className="text-3xl font-display font-bold">
                 Game Ended
               </h2>
               <p className="text-gray-600">
                 This game has ended or you've been disconnected for too long.
               </p>
             </div>

             <Button size="lg" onClick={onReturnHome} className="w-full">
               Return to Home
             </Button>
           </div>
         </Card>
       </GameLayout>
     )
   }
   ```

3. **Generic Error Fallback**
   ```tsx
   function ErrorFallback({ error, resetError }) {
     return (
       <GameLayout centerContent>
         <Card className="p-8 max-w-md">
           <div className="flex flex-col items-center space-y-6 text-center">
             <div className="w-20 h-20 rounded-full bg-red-100 flex items-center justify-center">
               <AlertTriangle className="w-10 h-10 text-red-500" />
             </div>

             <div className="space-y-2">
               <h2 className="text-3xl font-display font-bold">
                 Oops! Something went wrong
               </h2>
               <p className="text-gray-600">
                 Don't worry, it's not your fault. Try refreshing the page or going back home.
               </p>
             </div>

             <div className="flex flex-col w-full gap-3">
               <Button size="lg" onClick={resetError}>
                 Try Again
               </Button>
               <Button variant="outline" onClick={() => window.location.href = '/'}>
                 Go to Home
               </Button>
             </div>

             {process.env.NODE_ENV === 'development' && (
               <details className="mt-4 text-left w-full">
                 <summary className="text-sm text-muted-foreground cursor-pointer">
                   Error details (dev only)
                 </summary>
                 <pre className="mt-2 text-xs bg-muted p-3 rounded overflow-auto">
                   {error.toString()}
                 </pre>
               </details>
             )}
           </div>
         </Card>
       </GameLayout>
     )
   }
   ```

#### 4. Toast Notifications

**Use when:** Non-critical errors that don't need to block the UI

```tsx
// Using toast (assumes toast library is set up)
import { toast } from 'sonner' // or your toast library

// Success
toast.success('Answer submitted!')

// Error
toast.error('Failed to submit. Please try again.')

// Warning
toast.warning('Connection unstable')

// Info
toast.info('New player joined!')
```


---

## Empty States

### Empty State Patterns

#### 1. No Data Available

**Use when:** List/grid has no items to show

```tsx
function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: React.ComponentType<{ className?: string }>
  title: string
  description: string
  action?: { label: string; onClick: () => void }
}) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
        <Icon className="w-8 h-8 text-muted-foreground" />
      </div>
      <h3 className="text-lg font-display font-semibold mb-2">
        {title}
      </h3>
      <p className="text-gray-600 mb-6 max-w-sm">
        {description}
      </p>
      {action && (
        <Button onClick={action.onClick}>
          {action.label}
        </Button>
      )}
    </div>
  )
}
```

**Examples Needed:**

1. **Lobby - No Players**
   ```tsx
   {connectedPlayers.length === 0 ? (
     <Card className="p-12">
       <EmptyState
         icon={Users}
         title="No players yet"
         description="Share your room code to invite friends! They'll appear here once they join."
       />
     </Card>
   ) : (
     <PlayerList players={connectedPlayers} />
   )}
   ```

2. **Lobby - No Spectators**
   ```tsx
   {spectators.length === 0 ? (
     <Card className="p-8 bg-white/50">
       <EmptyState
         icon={Eye}
         title="No spectators watching"
         description="Others can join as spectators to watch the fun!"
       />
     </Card>
   ) : (
     <PlayerList players={spectators} />
   )}
   ```

3. **Drawing Phase - Waiting for Strokes**
   ```tsx
   {strokes.length === 0 && (
     <div className="absolute inset-0 flex items-center justify-center">
       <div className="text-center space-y-2">
         <Pencil className="w-12 h-12 text-muted-foreground mx-auto" />
         <p className="text-gray-600">
           Waiting for {drawer?.name} to start drawing...
         </p>
       </div>
     </div>
   )}
   ```

4. **Recap Phase - No Points Earned**
   ```tsx
   {scoreBreakdown.filter(s => s.totalEarned > 0).length === 0 && (
     <Card className="p-8">
       <EmptyState
         icon={TrendingDown}
         title="No points this round"
         description="Better luck next time! Keep playing to improve your score."
       />
     </Card>
   )}
   ```

#### 2. First-Time Experience

**Use when:** Feature hasn't been used yet, guide user

```tsx
<Card className="p-8 bg-gradient-to-br from-primary/5 to-accent/5 border-2 border-dashed border-primary/20">
  <div className="flex flex-col items-center text-center space-y-4">
    <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
      <Sparkles className="w-8 h-8 text-primary" />
    </div>
    <div className="space-y-2">
      <h3 className="text-xl font-display font-bold">
        Welcome to Drawma!
      </h3>
      <p className="text-gray-600 max-w-md">
        Create a game or join an existing one using a room code. It's easy and fun!
      </p>
    </div>
    <div className="flex gap-3">
      <Button size="lg">Create Game</Button>
      <Button size="lg" variant="outline">Join Game</Button>
    </div>
  </div>
</Card>
```

#### 3. Action Required

**Use when:** User needs to do something before content appears

```tsx
<Card className="p-8">
  <div className="flex flex-col items-center text-center space-y-4">
    <div className="w-16 h-16 rounded-full bg-yellow-100 flex items-center justify-center">
      <AlertCircle className="w-8 h-8 text-yellow-600" />
    </div>
    <div className="space-y-2">
      <h3 className="text-xl font-display font-bold">
        Waiting for Host
      </h3>
      <p className="text-gray-600">
        The host needs to start the game. Sit tight!
      </p>
    </div>
  </div>
</Card>
```


---

## State Priority Matrix

When multiple states occur simultaneously, show them in this priority:

1. **Critical Error** (blocks app entirely)
2. **Loading** (initial load or major operation)
3. **Error** (recoverable error with action)
4. **Empty** (no data but app is functional)
5. **Success** (content loaded and shown)

Example:
```tsx
function AnswerGrid() {
  // 1. Critical error takes precedence
  if (criticalError) {
    return <FullScreenError error={criticalError} />
  }

  // 2. Loading state
  if (isLoading) {
    return <AnswerCardSkeleton />
  }

  // 3. Recoverable error
  if (error) {
    return (
      <Card className="p-6 bg-red-50">
        <ErrorMessage error={error} onRetry={refetch} />
      </Card>
    )
  }

  // 4. Empty state
  if (answers.length === 0) {
    return <EmptyState title="No answers yet" />
  }

  // 5. Success - show content
  return <AnswerCards answers={answers} />
}
```


---

## Implementation Checklist

### Loading States Needed
- [ ] Landing Page - Create Game button
- [ ] Landing Page - Join Game button
- [ ] Landing Page - Watch Game button
- [ ] Avatar Creation - Ready button
- [ ] Lobby - Start Game button (host only)
- [ ] Lobby - Player list loading (skeleton)
- [ ] Drawing Phase - Canvas loading
- [ ] Guessing Phase - Answers loading (skeleton)
- [ ] Recap Phase - Score calculation loading

### Error States Needed
- [ ] Landing Page - Invalid room code
- [ ] Landing Page - Room not found
- [ ] Landing Page - Room full error
- [ ] Landing Page - Network error
- [ ] Avatar Creation - Name validation errors
- [ ] Avatar Creation - Canvas empty error
- [ ] Lobby - Failed to start game
- [ ] Lobby - Disconnected from room
- [ ] Drawing Phase - Failed to submit drawing
- [ ] Guessing Phase - Failed to submit guess
- [ ] Global - Connection lost banner
- [ ] Global - Session expired page
- [ ] Global - Generic error boundary

### Empty States Needed
- [ ] Lobby - No players joined yet
- [ ] Lobby - No spectators watching
- [ ] Drawing Phase - Waiting for drawer
- [ ] Guessing Phase - No answers available
- [ ] Recap Phase - No points earned


---

## Best Practices Summary

### Loading States
DO ✓
- Show loading for operations > 300ms
- Use descriptive text ("Joining game..." not just "Loading...")
- Disable buttons during async operations
- Use skeleton screens for lists/grids
- Provide progress indicators for long operations

DON'T ✗
- Don't show generic "Loading..." without context
- Don't use loading states for instant operations
- Don't block entire UI for small updates
- Don't forget to handle loading errors

### Error States
DO ✓
- Use friendly, conversational language
- Explain what happened and why
- Provide clear next steps
- Offer recovery actions (Retry, Go Home)
- Use semantic colors (red for errors)

DON'T ✗
- Don't show technical error messages to users
- Don't blame the user ("You entered...")
- Don't leave users stuck without options
- Don't use ALL CAPS or aggressive tone

### Empty States
DO ✓
- Explain why it's empty
- Guide users on what to do next
- Use illustrations or icons for visual interest
- Maintain playful brand personality
- Provide clear call-to-action

DON'T ✗
- Don't just show blank screens
- Don't use technical language
- Don't forget to test empty states
- Don't overwhelm with too much text


---

## Resources

- [Empty States - Laws of UX](https://lawsofux.com/empty-state/)
- [Error Messages - Nielsen Norman Group](https://www.nngroup.com/articles/error-message-guidelines/)
- [Loading Patterns - Google Material Design](https://material.io/design/communication/loading.html)
- [Skeleton Screens - Luke Wroblewski](https://www.lukew.com/ff/entry.asp?1797)
