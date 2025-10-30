# Sound & Animation Quick Start Guide

Quick reference for using Drawma's sound and animation system.

## Sound Effects

### Import and Use

```typescript
import { useSounds } from '@/hooks/useSounds'

function MyComponent() {
  const { playSound, toggleMute, isMuted } = useSounds()

  return (
    <button onClick={() => playSound('button-click')}>
      Click Me
    </button>
  )
}
```

### Available Sounds

| Sound Name | Use Case | Description |
|------------|----------|-------------|
| `button-click` | UI interactions | Soft pop |
| `timer-warning` | Timer alerts | Urgent beep at 10s |
| `answer-submit` | Form submissions | Pitch rise |
| `correct-answer` | Reveal correct answer | 3-note chord |
| `points-awarded` | Score increase | Coin/bell |
| `round-transition` | Phase changes | Whoosh |
| `winner-celebration` | Game winner | 4-note fanfare |
| `player-join` | Player enters lobby | 2-note notification |

### Volume Control Component

Add to any header or layout:

```typescript
import { VolumeControl } from '@/components/ui/volume-control'

<VolumeControl className="ml-auto" />
```

## Animations

### Page Transitions

```typescript
import { motion } from 'framer-motion'
import { pageTransition } from '@/lib/animations'

<motion.div
  variants={pageTransition}
  initial="initial"
  animate="animate"
  exit="exit"
>
  {/* Your content */}
</motion.div>
```

### Button Animations

Buttons automatically animate! To disable:

```typescript
<Button noAnimation>No Animation</Button>
```

### Card Hover Effects

```typescript
import { motion } from 'framer-motion'
import { cardHover } from '@/lib/animations'

<motion.div {...cardHover}>
  {/* Card content */}
</motion.div>
```

### Staggered Lists

```typescript
import { motion } from 'framer-motion'
import { staggerChildren, staggerItem } from '@/lib/animations'

<motion.ul variants={staggerChildren} initial="initial" animate="animate">
  {items.map(item => (
    <motion.li key={item.id} variants={staggerItem}>
      {item.name}
    </motion.li>
  ))}
</motion.ul>
```

### Loading States

```typescript
import { LoadingSpinner } from '@/components/ui/loading-spinner'

<LoadingSpinner size="md" text="Loading game..." />
```

### Skeleton Loaders

```typescript
import { Skeleton, SkeletonText, SkeletonCard } from '@/components/ui/skeleton'

// Simple skeleton
<Skeleton className="h-10 w-full" />

// Text skeleton (3 lines)
<SkeletonText lines={3} />

// Card skeleton
<SkeletonCard />
```

### Score Count-Up

```typescript
import { motion } from 'framer-motion'
import { scoreCountUp } from '@/lib/animations'

<motion.span variants={scoreCountUp} animate="animate">
  +1000
</motion.span>
```

## Common Patterns

### Button with Sound

```typescript
const { playSound } = useSounds()

<Button onClick={() => {
  playSound('button-click')
  handleAction()
}}>
  Submit
</Button>
```

### Animated Modal

```typescript
import { scaleIn } from '@/lib/animations'

<AnimatePresence>
  {isOpen && (
    <motion.div
      variants={scaleIn}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      {/* Modal content */}
    </motion.div>
  )}
</AnimatePresence>
```

### Success Notification with Sound

```typescript
const { playSound } = useSounds()

const showSuccess = () => {
  playSound('correct-answer')
  // Show toast/notification
}
```

### Timer Warning

Already built into `<Timer />` component:

```typescript
<Timer
  seconds={timeLeft}
  totalSeconds={60}
  warningThreshold={10} // Plays sound at 10s
/>
```

## Spring Configurations

Pre-configured springs for different feels:

```typescript
import {
  bouncySpring,  // Playful (default for buttons)
  smoothSpring,  // Gentle
  snappySpring,  // Quick
  gentleSpring   // Subtle
} from '@/lib/animations'

<motion.div
  whileHover={{ scale: 1.1 }}
  transition={bouncySpring}
>
  Hover me
</motion.div>
```

## Accessibility

### Respect Reduced Motion

```typescript
import { getAccessibleTransition } from '@/lib/animations'

const transition = getAccessibleTransition(bouncySpring)
```

### Mute State in UI

```typescript
const { isMuted } = useSounds()

{isMuted && <span>🔇 Sounds muted</span>}
```

## Pro Tips

1. **Stagger sound effects** for multiple actions:
   ```typescript
   items.forEach((item, index) => {
     setTimeout(() => playSound('points-awarded'), index * 300)
   })
   ```

2. **Combine animations** for rich effects:
   ```typescript
   <motion.div
     initial={{ opacity: 0, y: 20, scale: 0.9 }}
     animate={{ opacity: 1, y: 0, scale: 1 }}
     transition={{ type: 'spring', stiffness: 300 }}
   />
   ```

3. **Use `useRef` to prevent duplicate sounds**:
   ```typescript
   const hasPlayed = useRef(false)

   useEffect(() => {
     if (!hasPlayed.current) {
       playSound('winner-celebration')
       hasPlayed.current = true
     }
   }, [])
   ```

4. **Animate on state changes**:
   ```typescript
   <motion.div
     animate={isActive ? { scale: 1.1 } : { scale: 1 }}
     transition={bouncySpring}
   />
   ```

## Troubleshooting

**Sound not playing?**
- Check if browser tab is muted
- Verify audio context initialized (first user interaction)
- Check console for errors

**Animations janky?**
- Ensure using `transform` and `opacity` only
- Check for layout-affecting properties
- Verify no competing CSS transitions

**Mute not persisting?**
- Check localStorage permissions
- Verify key: `drawma-audio-muted`

## Performance

All animations are GPU-accelerated and all sounds are non-blocking. No performance impact on gameplay!

**Build size:**
- Sound system: ~3KB
- Animation utilities: ~2KB
- Total bundle: 408KB (126KB gzipped)

---

For full documentation, see `/SOUND_ANIMATION_IMPLEMENTATION.md`
