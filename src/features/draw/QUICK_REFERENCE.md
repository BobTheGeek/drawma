# Drawing System Quick Reference

## Import Everything
```typescript
import {
  // Components
  DrawingCanvas,
  DrawingToolbar,
  DrawingViewer,
  
  // Hooks
  useCanvas,
  useDrawingSync,
  useDrawingViewer,
  
  // Constants
  BRUSH_SIZES,
} from '@/features/draw'

import { useDrawingStore, useStrokes } from '@/stores/drawingStore'
```

## Basic Usage

### 1. Simple Drawing Canvas
```typescript
function MyApp() {
  return (
    <DrawingCanvas
      color="#FF5733"
      brushSize={4}
      onStrokeComplete={(stroke) => console.log(stroke)}
    />
  )
}
```

### 2. Complete Drawing Interface
```typescript
function DrawingInterface() {
  const [brushSize, setBrushSize] = useState(BRUSH_SIZES.medium)
  const undoLastStroke = useDrawingStore(state => state.undoLastStroke)
  const clearCanvas = useDrawingStore(state => state.clearCanvas)
  const canUndo = useDrawingStore(state => state.canUndo)

  return (
    <>
      <DrawingToolbar
        onBrushSizeChange={setBrushSize}
        onUndo={undoLastStroke}
        onClear={clearCanvas}
        currentBrushSize={brushSize}
        canUndo={canUndo}
      />
      <DrawingCanvas color="#FF5733" brushSize={brushSize} />
    </>
  )
}
```

### 3. Multiplayer with Firebase
```typescript
function MultiplayerDrawing({ roomCode, roundNumber, playerId, drawerId }) {
  const isDrawer = playerId === drawerId
  const [brushSize, setBrushSize] = useState(BRUSH_SIZES.medium)
  
  // Setup Firebase sync
  useDrawingSync({
    roomCode,
    roundNumber,
    isDrawer,
    onError: (error) => console.error('Sync error:', error),
  })

  return (
    <DrawingCanvas
      color={playerColor}
      brushSize={brushSize}
      disabled={!isDrawer}
    />
  )
}
```

### 4. Viewer Mode
```typescript
function ViewerMode({ roomCode, roundNumber }) {
  const strokes = useStrokes()
  useDrawingViewer(roomCode, roundNumber)

  return <DrawingViewer strokes={strokes} />
}
```

## API Reference

### DrawingCanvas Props
| Prop | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| `color` | `string` | Yes | - | Drawing color (hex) |
| `brushSize` | `number` | Yes | - | Brush size (1-50) |
| `disabled` | `boolean` | No | `false` | Read-only mode |
| `onStrokeComplete` | `(stroke: Stroke) => void` | No | - | Stroke callback |
| `className` | `string` | No | `''` | CSS classes |

### DrawingToolbar Props
| Prop | Type | Required | Description |
|------|------|----------|-------------|
| `onBrushSizeChange` | `(size: number) => void` | Yes | Brush size callback |
| `onUndo` | `() => void` | Yes | Undo callback |
| `onClear` | `() => void` | Yes | Clear callback |
| `currentBrushSize` | `number` | No | Current size for highlight |
| `canUndo` | `boolean` | No | Disable undo button |
| `disabled` | `boolean` | No | Disable all controls |

### DrawingViewer Props
| Prop | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| `strokes` | `Stroke[]` | Yes | - | Strokes to render |
| `width` | `number` | No | Container width | Canvas width |
| `height` | `number` | No | Container height | Canvas height |
| `backgroundColor` | `string` | No | `'#ffffff'` | Background color |

### useDrawingSync Options
| Option | Type | Required | Default | Description |
|--------|------|----------|---------|-------------|
| `roomCode` | `string` | Yes | - | Game room code |
| `roundNumber` | `number` | Yes | - | Current round |
| `enabled` | `boolean` | No | `true` | Enable sync |
| `debounceMs` | `number` | No | `50` | Sync debounce time |
| `isDrawer` | `boolean` | No | `true` | Can send strokes |
| `onError` | `(error: Error) => void` | No | - | Error callback |
| `onConnectionChange` | `(connected: boolean) => void` | No | - | Connection callback |

## Store Selectors

```typescript
// Get all completed strokes
const strokes = useStrokes()

// Get current stroke being drawn
const currentStroke = useCurrentStroke()

// Get brush settings
const { size, color } = useBrushSettings()

// Get drawing state
const isDrawing = useIsDrawing()

// Get history state
const { canUndo, canRedo } = useDrawingHistory()

// Get all strokes including current
const allStrokes = useAllStrokes()
```

## Store Actions

```typescript
const {
  startStroke,
  addPoint,
  endStroke,
  undoLastStroke,
  redoStroke,
  clearCanvas,
  setBrushSize,
  setBrushColor,
  loadStrokes,
  addStroke,
  getCanvasAsImage,
  reset,
} = useDrawingStore()
```

## Utility Functions

### Coordinate Conversion
```typescript
import { normalizeCoordinates, denormalizeCoordinates } from '@/features/draw'

// Pixels to 0-1 range
const normalized = normalizeCoordinates(x, y, canvasWidth, canvasHeight)

// 0-1 range to pixels
const pixels = denormalizeCoordinates(normalizedX, normalizedY, canvasWidth, canvasHeight)
```

### Event Coordinates
```typescript
import { getMouseCoordinates, getTouchCoordinates } from '@/features/draw'

const mouseCoords = getMouseCoordinates(mouseEvent, canvas)
const touchCoords = getTouchCoordinates(touchEvent, canvas)
```

### Canvas Operations
```typescript
import { setupCanvas, clearCanvas, captureCanvasAsBase64 } from '@/features/draw'

const ctx = setupCanvas(canvas)
clearCanvas(ctx, canvas)
const imageData = captureCanvasAsBase64(canvas)
```

### Stroke Optimization
```typescript
import { optimizeStrokePoints } from '@/features/draw'

const optimized = optimizeStrokePoints(stroke.points, 0.002)
```

## Constants

```typescript
import { BRUSH_SIZES } from '@/features/draw'

BRUSH_SIZES.thin    // 2px
BRUSH_SIZES.medium  // 4px
BRUSH_SIZES.thick   // 8px
```

## Common Patterns

### Export Drawing as Image
```typescript
const handleExport = () => {
  const canvas = document.querySelector('canvas') as HTMLCanvasElement
  const getCanvasAsImage = useDrawingStore.getState().getCanvasAsImage
  const imageData = getCanvasAsImage(canvas)
  
  // Use imageData (base64 PNG)
  console.log(imageData)
}
```

### Reset Drawing System
```typescript
const handleReset = () => {
  const reset = useDrawingStore.getState().reset
  reset() // Clears all strokes and state
}
```

### Check if Drawing is Empty
```typescript
const strokes = useStrokes()
const isEmpty = strokes.length === 0
```

### Get Stroke Count
```typescript
const strokes = useStrokes()
const count = strokes.length
```

### Get Total Points
```typescript
const strokes = useStrokes()
const totalPoints = strokes.reduce((sum, s) => sum + s.points.length, 0)
```

## CSS Styling

### Canvas Container
```css
.drawing-canvas-container {
  width: 100%;
  height: 100%;
  position: relative;
  background: white;
  overflow: hidden;
}
```

### Toolbar Container
```css
.drawing-toolbar-container {
  padding: 1rem;
  border-bottom: 1px solid var(--border);
  background: var(--background);
}
```

### Fullscreen Layout
```css
.drawing-phase {
  display: flex;
  flex-direction: column;
  height: 100vh;
}

.drawing-phase .canvas-area {
  flex: 1;
  overflow: hidden;
}
```

## Troubleshooting

### Canvas appears blurry
```typescript
// Ensure setupCanvas is called
useEffect(() => {
  const canvas = canvasRef.current
  if (canvas) {
    setupCanvas(canvas) // Handles DPI scaling
  }
}, [])
```

### Touch scrolling on mobile
```tsx
// Add touchAction to canvas style
<DrawingCanvas
  {...props}
  style={{ touchAction: 'none' }}
/>
```

### Strokes not syncing
```typescript
// Check Firebase sync is enabled
useDrawingSync({
  roomCode,
  roundNumber,
  enabled: true, // Make sure this is true
  isDrawer: true, // Make sure drawer can send
})
```

### Memory leak warnings
```typescript
// Ensure cleanup in useEffect
useEffect(() => {
  // ... setup code
  
  return () => {
    // Cleanup listeners, timers, etc.
  }
}, [dependencies])
```

## Testing

### Test Drawing Locally
```typescript
import { DrawingDemo } from '@/features/draw/DrawingDemo'

function App() {
  return <DrawingDemo />
}
```

### Test with Firebase
```typescript
import { DrawingPhaseExample } from '@/features/draw/DrawingPhaseExample'

function App() {
  return (
    <DrawingPhaseExample
      roomCode="TEST123"
      roundNumber={1}
      playerColor="#FF5733"
      playerId="player1"
      drawerId="player1"
    />
  )
}
```

## Performance Tips

1. **Use selectors**: Only subscribe to needed state
   ```typescript
   // Good
   const strokes = useStrokes()
   
   // Bad
   const { strokes } = useDrawingStore()
   ```

2. **Memoize callbacks**: Prevent unnecessary re-renders
   ```typescript
   const handleStrokeComplete = useCallback((stroke) => {
     console.log(stroke)
   }, [])
   ```

3. **Optimize stroke points**: Before saving to Firebase
   ```typescript
   const optimized = optimizeStrokePoints(stroke.points)
   ```

4. **Debounce sync**: Default 50ms is optimal
   ```typescript
   useDrawingSync({ debounceMs: 50 }) // Good default
   ```

5. **Cleanup on unmount**: Always cleanup
   ```typescript
   useEffect(() => {
     return () => {
       // Cleanup code
     }
   }, [])
   ```

## Next Steps

1. Import components into your game phases
2. Connect to game state (roomCode, playerId, etc.)
3. Add UI polish (animations, feedback)
4. Test on mobile devices
5. Monitor Firebase usage
6. Add analytics tracking

## Support

- Full docs: `/src/features/draw/README.md`
- Architecture: `/src/features/draw/ARCHITECTURE.md`
- Examples: `/src/features/draw/DrawingPhaseExample.tsx`
- Demo: `/src/features/draw/DrawingDemo.tsx`
