# Drawing Canvas System

Complete canvas rendering and real-time synchronization system for Drawma multiplayer drawing game.

## Features

- **High-performance Canvas Rendering**: Smooth 60fps drawing with `requestAnimationFrame`
- **Cross-device Input Handling**: Unified mouse and touch event support
- **Real-time Synchronization**: Firebase Realtime Database integration for multiplayer
- **Resolution Independence**: Normalized coordinates (0-1) for all devices
- **Performance Optimized**: Supports up to 30 concurrent viewers
- **Touch-friendly**: Prevents scroll/zoom during drawing on mobile devices

## Components

### DrawingCanvas

Main interactive drawing surface with full mouse and touch support.

```tsx
import { DrawingCanvas } from '@/features/draw'

function MyDrawingApp() {
  const handleStrokeComplete = (stroke: Stroke) => {
    console.log('Stroke completed!', stroke)
  }

  return (
    <DrawingCanvas
      color="#FF5733"
      brushSize={4}
      disabled={false}
      onStrokeComplete={handleStrokeComplete}
    />
  )
}
```

**Props:**
- `color: string` - Drawing color (player's assigned color)
- `brushSize: number` - Brush size in pixels (1-50)
- `disabled?: boolean` - Read-only mode (default: false)
- `onStrokeComplete?: (stroke: Stroke) => void` - Callback when stroke ends

### DrawingToolbar

Controls for brush size, undo, and clear operations.

```tsx
import { DrawingToolbar, BRUSH_SIZES } from '@/features/draw'
import { useDrawingStore } from '@/stores/drawingStore'

function MyToolbar() {
  const [brushSize, setBrushSize] = useState(BRUSH_SIZES.medium)
  const canUndo = useDrawingStore(state => state.canUndo)
  const undoLastStroke = useDrawingStore(state => state.undoLastStroke)
  const clearCanvas = useDrawingStore(state => state.clearCanvas)

  return (
    <DrawingToolbar
      onBrushSizeChange={setBrushSize}
      onUndo={undoLastStroke}
      onClear={clearCanvas}
      currentBrushSize={brushSize}
      canUndo={canUndo}
    />
  )
}
```

**Brush Size Presets:**
- `BRUSH_SIZES.thin` = 2px
- `BRUSH_SIZES.medium` = 4px
- `BRUSH_SIZES.thick` = 8px

### DrawingViewer

Read-only canvas for viewing others' drawings.

```tsx
import { DrawingViewer } from '@/features/draw'
import { useStrokes } from '@/stores/drawingStore'

function ViewerMode() {
  const strokes = useStrokes()

  return (
    <DrawingViewer
      strokes={strokes}
      width={800}
      height={600}
    />
  )
}
```

**Props:**
- `strokes: Stroke[]` - Array of strokes to render
- `width?: number` - Canvas width (optional, defaults to container)
- `height?: number` - Canvas height (optional, defaults to container)
- `backgroundColor?: string` - Background color (default: white)

## Hooks

### useCanvas

Low-level hook for custom canvas implementations.

```tsx
import { useCanvas } from '@/features/draw'

function CustomCanvas() {
  const {
    canvasRef,
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd,
    undo,
    clear,
    exportImage,
    isDrawing,
    canUndo,
  } = useCanvas({
    color: '#FF5733',
    brushSize: 4,
    autoRender: true,
  })

  return (
    <canvas
      ref={canvasRef}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      style={{ width: '100%', height: '100%', touchAction: 'none' }}
    />
  )
}
```

### useDrawingSync

Firebase real-time synchronization for multiplayer drawing.

```tsx
import { useDrawingSync } from '@/features/draw'

function DrawingPhase({ roomCode, roundNumber, isDrawer }) {
  const { isConnected, syncNow, clearRemote } = useDrawingSync({
    roomCode,
    roundNumber,
    enabled: true,
    isDrawer,
    onError: (error) => console.error('Sync error:', error),
    onConnectionChange: (connected) => console.log('Connected:', connected),
  })

  return (
    <div>
      <p>Connection: {isConnected ? 'Active' : 'Inactive'}</p>
      {/* Your drawing UI */}
    </div>
  )
}
```

**Options:**
- `roomCode: string` - Game room code
- `roundNumber: number` - Current round number
- `enabled?: boolean` - Enable/disable sync (default: true)
- `debounceMs?: number` - Debounce time for updates (default: 50ms)
- `isDrawer?: boolean` - Whether user can send strokes (default: true)
- `onError?: (error: Error) => void` - Error callback
- `onConnectionChange?: (connected: boolean) => void` - Connection state callback

### useDrawingViewer

Simplified hook for viewers (non-drawers) to watch real-time drawing.

```tsx
import { useDrawingViewer } from '@/features/draw'
import { DrawingViewer } from '@/features/draw'
import { useStrokes } from '@/stores/drawingStore'

function ViewerComponent({ roomCode, roundNumber }) {
  const { isConnected } = useDrawingViewer(roomCode, roundNumber, true)
  const strokes = useStrokes()

  return (
    <div>
      <p>Watching: {isConnected ? 'Live' : 'Offline'}</p>
      <DrawingViewer strokes={strokes} />
    </div>
  )
}
```

## Utilities

### Canvas Operations

```tsx
import {
  setupCanvas,
  resizeCanvas,
  clearCanvas,
  captureCanvasAsBase64,
} from '@/features/draw'

const canvas = document.querySelector('canvas')
const ctx = setupCanvas(canvas) // Initialize with DPI scaling
resizeCanvas(canvas) // Resize while maintaining content
clearCanvas(ctx, canvas) // Clear entire canvas
const imageData = captureCanvasAsBase64(canvas) // Export as base64
```

### Coordinate Utilities

```tsx
import {
  normalizeCoordinates,
  denormalizeCoordinates,
  getMouseCoordinates,
  getTouchCoordinates,
} from '@/features/draw'

// Normalize pixel coordinates to 0-1 range
const normalized = normalizeCoordinates(x, y, width, height)

// Denormalize back to pixels
const pixels = denormalizeCoordinates(normalized.x, normalized.y, width, height)

// Get coordinates from events
const mouseCoords = getMouseCoordinates(mouseEvent, canvas)
const touchCoords = getTouchCoordinates(touchEvent, canvas)
```

### Stroke Optimization

```tsx
import { optimizeStrokePoints } from '@/features/draw'

const stroke: Stroke = {
  points: [...manyPoints],
  color: '#FF5733',
  size: 4,
}

// Reduce point density for smaller data size
const optimized = optimizeStrokePoints(stroke.points, 0.002)
// Returns fewer points while maintaining visual fidelity
```

## Complete Integration Example

See `DrawingPhaseExample.tsx` for a complete implementation showing:
- Canvas setup with toolbar
- Firebase real-time sync
- Drawing store integration
- Connection status indicator
- Submit drawing functionality

## Performance Considerations

1. **Rendering**: Uses `requestAnimationFrame` for smooth 60fps
2. **Data Size**: Stroke points are optimized before Firebase transmission
3. **Debouncing**: Stroke updates are batched (50ms default)
4. **Memory**: Canvas contexts are properly cleaned up on unmount
5. **Network**: Minimal bandwidth via delta updates and compression

## Touch Device Support

The canvas automatically:
- Prevents page scroll during drawing
- Prevents pinch-zoom gestures
- Handles multi-touch (tracks first touch only)
- Works on iOS Safari and Chrome Android

Set `touchAction: 'none'` on canvas element to ensure proper behavior:

```tsx
<canvas style={{ touchAction: 'none' }} />
```

## Browser Compatibility

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+
- iOS Safari 14+
- Chrome Android 90+

## Testing Checklist

- [ ] Smooth drawing on desktop (mouse)
- [ ] Smooth drawing on mobile (touch)
- [ ] Strokes sync to Firebase < 100ms
- [ ] No lag with 30 concurrent viewers
- [ ] Undo removes last stroke correctly
- [ ] Clear canvas works with confirmation
- [ ] Canvas responsive to all screen sizes
- [ ] No touch scroll during drawing
- [ ] Export image produces valid base64

## Troubleshooting

**Issue: Drawing lags on mobile**
- Check `touchAction: 'none'` is set
- Verify `requestAnimationFrame` is being used
- Reduce stroke point density with `optimizeStrokePoints`

**Issue: Strokes not syncing**
- Check Firebase Realtime Database rules
- Verify room code and round number are correct
- Check browser console for connection errors

**Issue: Canvas appears blurry**
- Ensure `setupCanvas` is called to handle DPI scaling
- Check `window.devicePixelRatio` is being applied

**Issue: Touch events not working**
- Call `event.preventDefault()` in touch handlers
- Set `touchAction: 'none'` on canvas
- Check for conflicting event listeners

## Architecture

```
DrawingCanvas
  └─ useCanvas
      ├─ Drawing Store (Zustand)
      ├─ Canvas Utils (rendering)
      └─ Event Handlers (mouse/touch)

useDrawingSync
  ├─ Firebase Realtime DB
  ├─ Drawing Store (Zustand)
  └─ Stroke Optimization

DrawingViewer
  └─ Canvas Utils (read-only rendering)
```

## File Structure

```
/src/features/draw/
├── DrawingCanvas.tsx       # Main interactive canvas
├── DrawingToolbar.tsx      # Brush controls & actions
├── DrawingViewer.tsx       # Read-only canvas
├── useCanvas.ts            # Canvas operations hook
├── useDrawingSync.ts       # Firebase sync hook
├── canvasUtils.ts          # Low-level canvas utilities
├── DrawingPhaseExample.tsx # Complete example
├── index.ts                # Exports
└── README.md               # This file
```

## Next Steps

1. Integrate `DrawingCanvas` into your game phases
2. Add connection status indicators
3. Implement timer countdown during drawing phase
4. Add drawing replay feature for recap phase
5. Add drawing quality compression for storage optimization
