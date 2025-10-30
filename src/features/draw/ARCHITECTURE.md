# Canvas Drawing System Architecture

## Component Hierarchy

```
┌─────────────────────────────────────────────────────────────┐
│                     Game Phase Component                     │
│                   (DrawingPhase/RecapPhase)                   │
└───────────────────────┬─────────────────────────────────────┘
                        │
        ┌───────────────┴──────────────┐
        │                              │
        ▼                              ▼
┌───────────────┐              ┌──────────────┐
│ DrawingCanvas │              │DrawingToolbar│
│  (Interactive)│              │  (Controls)  │
└───────┬───────┘              └──────┬───────┘
        │                              │
        │         useCanvas Hook       │
        └──────────────┬───────────────┘
                       │
                       ▼
        ┌──────────────────────────┐
        │    Drawing Store         │
        │      (Zustand)           │
        │  - strokes: Stroke[]     │
        │  - currentStroke         │
        │  - brushSize, color      │
        │  - undo/redo stacks      │
        └──────────┬───────────────┘
                   │
                   ▼
        ┌──────────────────────────┐
        │   useDrawingSync Hook    │
        │   (Firebase Realtime)    │
        └──────────┬───────────────┘
                   │
                   ▼
        ┌──────────────────────────┐
        │  Firebase Realtime DB    │
        │ /drawings/{room}/{round} │
        └──────────────────────────┘
```

## Data Flow

### Drawing Flow (Drawer)
```
1. User Input (Mouse/Touch)
   │
   ├─→ getMouseCoordinates() / getTouchCoordinates()
   │
   ▼
2. Normalized Coordinates (0-1 range)
   │
   ├─→ startStroke(x, y) / addPoint(x, y) / endStroke()
   │
   ▼
3. Drawing Store Update
   │
   ├─→ currentStroke updated
   ├─→ On endStroke: add to strokes array
   │
   ▼
4. Canvas Rendering (requestAnimationFrame)
   │
   ├─→ denormalizeCoordinates() for display
   ├─→ renderStroke() with quadratic curves
   │
   ▼
5. Firebase Sync (debounced 50ms)
   │
   ├─→ optimizeStrokePoints()
   ├─→ saveStroke(roomCode, roundNumber, stroke)
   │
   ▼
6. Firebase Realtime DB
```

### Viewing Flow (Viewer)
```
1. Firebase Realtime DB
   │
   ├─→ subscribeToDrawing(roomCode, roundNumber, callback)
   │
   ▼
2. Stroke Update Received
   │
   ├─→ loadStrokes(remoteStrokes)
   │
   ▼
3. Drawing Store Updated
   │
   ├─→ useStrokes() selector returns new array
   │
   ▼
4. DrawingViewer Re-renders
   │
   ├─→ renderAllStrokes()
   │
   ▼
5. Canvas Display Updated
```

## Event Flow

### Mouse Drawing
```
onMouseDown
   └─→ getMouseCoordinates(event, canvas)
       └─→ normalizeCoordinates(x, y, width, height)
           └─→ startStroke(normalizedX, normalizedY)
               └─→ Drawing Store: create currentStroke

onMouseMove (while isDrawing)
   └─→ getMouseCoordinates(event, canvas)
       └─→ normalizeCoordinates(x, y, width, height)
           └─→ addPoint(normalizedX, normalizedY)
               └─→ Drawing Store: append to currentStroke.points
                   └─→ requestAnimationFrame → renderStroke()

onMouseUp / onMouseLeave
   └─→ endStroke()
       └─→ Drawing Store: move currentStroke to strokes[]
           └─→ useDrawingSync: saveStroke() to Firebase
```

### Touch Drawing
```
onTouchStart
   └─→ event.preventDefault() (prevent scroll)
       └─→ getTouchCoordinates(event, canvas)
           └─→ normalizeCoordinates(x, y, width, height)
               └─→ startStroke(normalizedX, normalizedY)

onTouchMove
   └─→ event.preventDefault() (prevent scroll)
       └─→ getTouchCoordinates(event, canvas)
           └─→ normalizeCoordinates(x, y, width, height)
               └─→ addPoint(normalizedX, normalizedY)

onTouchEnd
   └─→ event.preventDefault()
       └─→ endStroke()
```

## State Management

### Drawing Store (Zustand)
```typescript
interface DrawingState {
  // Current state
  strokes: Stroke[]           // All completed strokes
  currentStroke: Stroke | null // Stroke being drawn
  
  // Settings
  brushSize: number           // 1-50
  brushColor: string          // Hex color
  
  // UI state
  isDrawing: boolean          // Is user currently drawing?
  canUndo: boolean            // Can undo action?
  canRedo: boolean            // Can redo action?
  
  // History
  undoStack: Stroke[][]       // Previous states
  redoStack: Stroke[][]       // Undone states
}
```

### Firebase Structure
```
/drawings
  /{roomCode}
    /{roundNumber}
      /strokes
        /{strokeId}
          - points: [{x: 0.5, y: 0.3}, ...]
          - color: "#FF5733"
          - size: 4
```

## Rendering Pipeline

### Initial Setup
```
1. setupCanvas(canvas)
   ├─→ Get devicePixelRatio
   ├─→ Scale canvas buffer (width × DPI, height × DPI)
   └─→ Scale context to match DPI

2. Configure context
   ├─→ imageSmoothingEnabled = true
   ├─→ imageSmoothingQuality = 'high'
   └─→ Ready for drawing
```

### Frame Rendering (60fps)
```
requestAnimationFrame(() => {
  1. clearCanvas(ctx, canvas)
  
  2. For each stroke in strokes:
     ├─→ Set strokeStyle = stroke.color
     ├─→ Set lineWidth = stroke.size
     ├─→ Set lineCap = 'round'
     └─→ Set lineJoin = 'round'
     
     3. Begin path
        ├─→ Denormalize first point
        └─→ moveTo(x, y)
     
     4. For each subsequent point:
        ├─→ Denormalize coordinates
        ├─→ Use quadraticCurveTo() for smoothness
        └─→ Or lineTo() for last point
     
     5. ctx.stroke()
})
```

## Optimization Strategies

### 1. Coordinate Normalization
- **Storage:** Coordinates as 0-1 floats (8 bytes per point)
- **Rendering:** Denormalize on-the-fly during render
- **Benefit:** Resolution-independent, minimal storage

### 2. Point Optimization
- **Algorithm:** Remove points < 2px apart
- **Implementation:** `optimizeStrokePoints(points, minDistance = 0.002)`
- **Benefit:** Reduces Firebase writes by ~30-50%

### 3. Debounced Sync
- **Interval:** 50ms batching
- **Implementation:** `setTimeout()` with clear on new points
- **Benefit:** Reduces Firebase operations by ~90%

### 4. Rendering Optimization
- **Technique:** `requestAnimationFrame()` for 60fps
- **Dirty Rectangles:** (Future) Only redraw changed areas
- **Layering:** (Future) Static strokes on base layer, active on top

### 5. Memory Management
- **Cleanup:** Remove event listeners on unmount
- **Canvas:** Clear contexts when switching phases
- **Timers:** Clear all setTimeout/setInterval

## Performance Metrics

### Target Performance
- **Drawing Latency:** < 16ms (60fps)
- **Firebase Sync:** < 100ms round-trip
- **Stroke Optimization:** 30-50% size reduction
- **Concurrent Viewers:** 30+ without degradation
- **Memory Usage:** < 50MB for 1000 strokes

### Measurement Points
```typescript
// Drawing latency
const start = performance.now()
renderAllStrokes(ctx, canvas, strokes)
const elapsed = performance.now() - start
console.log(`Render time: ${elapsed}ms`)

// Firebase sync latency
const syncStart = Date.now()
await saveStroke(roomCode, roundNumber, stroke)
const syncElapsed = Date.now() - syncStart
console.log(`Sync time: ${syncElapsed}ms`)

// Stroke size
const original = JSON.stringify(stroke.points).length
const optimized = JSON.stringify(optimizeStrokePoints(stroke.points)).length
const reduction = ((original - optimized) / original * 100).toFixed(1)
console.log(`Size reduction: ${reduction}%`)
```

## Error Handling

### Canvas Errors
```typescript
try {
  const ctx = setupCanvas(canvas)
} catch (error) {
  console.error('Canvas initialization failed:', error)
  // Fallback: Show "Canvas not supported" message
}
```

### Firebase Errors
```typescript
useDrawingSync({
  roomCode,
  roundNumber,
  onError: (error) => {
    if (error.code === 'PERMISSION_DENIED') {
      // Show: "Cannot save drawing - check permissions"
    } else if (error.code === 'NETWORK_ERROR') {
      // Show: "Offline - drawing saved locally"
    } else {
      // Show: "Drawing sync error - retrying..."
    }
  }
})
```

### Touch Event Errors
```typescript
try {
  event.preventDefault()
} catch (error) {
  // Some browsers don't allow preventDefault in passive listeners
  // Use `touchAction: 'none'` in CSS instead
}
```

## Browser Differences

### Safari iOS
- **Issue:** Passive touch listeners by default
- **Fix:** `style={{ touchAction: 'none' }}`

### Firefox
- **Issue:** Different DPI handling
- **Fix:** Use `window.devicePixelRatio` consistently

### Chrome Android
- **Issue:** Aggressive scroll restoration
- **Fix:** `preventDefault()` + `touchAction: 'none'`

## Testing Checklist

### Unit Tests (Future)
- [ ] `normalizeCoordinates()` edge cases
- [ ] `denormalizeCoordinates()` edge cases
- [ ] `optimizeStrokePoints()` maintains visual fidelity
- [ ] `renderStroke()` handles single-point strokes

### Integration Tests (Future)
- [ ] Drawing store actions update correctly
- [ ] Firebase sync saves and loads strokes
- [ ] Undo/redo maintains state consistency
- [ ] Canvas renders after resize

### E2E Tests (Future)
- [ ] Mouse drawing creates visible strokes
- [ ] Touch drawing works on mobile
- [ ] Multiple viewers see same drawing
- [ ] Undo syncs across clients
- [ ] Clear syncs across clients

## Deployment Checklist

- [ ] Environment variables configured (Firebase)
- [ ] Firebase Realtime DB rules set
- [ ] Canvas polyfills for older browsers (if needed)
- [ ] Touch event polyfills (if needed)
- [ ] Performance monitoring enabled
- [ ] Error tracking configured (Sentry, etc.)
- [ ] Analytics events for drawing actions
- [ ] A/B test different brush sizes
- [ ] Monitor Firebase usage/costs

## Maintenance

### Regular Tasks
- Monitor Firebase Realtime DB usage
- Review error logs weekly
- Test on new browser versions
- Update dependencies quarterly

### Performance Tuning
- Profile rendering with Chrome DevTools
- Analyze Firebase read/write patterns
- Optimize stroke compression algorithm
- Review memory usage with heap snapshots

### Feature Additions
- Follow established patterns in existing code
- Add tests for new features
- Update documentation (README.md)
- Add examples to DrawingDemo.tsx
