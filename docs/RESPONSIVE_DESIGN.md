# Responsive Design Guidelines

**Project:** Drawma - Multiplayer Drawing Game
**Approach:** Mobile-First, Progressive Enhancement
**Date:** October 27, 2025

## Philosophy

Drawma is designed **mobile-first** with progressive enhancement for larger screens. The game should be fully playable on the smallest phone screen (iPhone SE at 375px width) while taking advantage of additional screen real estate on tablets and desktops.

### Core Principles

1. **Touch-first, mouse-compatible**: Optimize for touch, enhance for mouse
2. **Content over chrome**: Maximize game content, minimize UI overhead
3. **Readable at all sizes**: Never sacrifice legibility for layout
4. **Fluid, not fixed**: Use relative units and flexible grids
5. **Test on real devices**: Emulators are helpful, but real devices reveal truth


---

## Breakpoint System

### Tailwind Breakpoints (Default)

```css
/* Mobile (default) */
@media (min-width: 0px) { }

/* Small tablets / Large phones */
sm: @media (min-width: 640px) { }

/* Tablets */
md: @media (min-width: 768px) { }

/* Small laptops */
lg: @media (min-width: 1024px) { }

/* Desktop */
xl: @media (min-width: 1280px) { }

/* Large desktop */
2xl: @media (min-width: 1536px) { }
```

### Our Usage Strategy

| Screen Size | Breakpoint | Target Devices | Layout Strategy |
|-------------|------------|----------------|-----------------|
| 320-639px | (default) | iPhone SE, Android phones | Single column, stacked |
| 640-767px | sm | iPhone Plus, small tablets | Tighter grids, 2-column where appropriate |
| 768-1023px | md | iPad, Android tablets | Multi-column layouts, sidebar patterns |
| 1024-1279px | lg | Small laptops, iPad landscape | Full multi-column, optimal for play |
| 1280px+ | xl, 2xl | Desktop monitors | Max-width containers, centered content |


---

## Layout Patterns by Screen Size

### Mobile (375px - 640px)

**Strategy:** Single column, full-width components, maximize vertical space

#### Landing Page
```tsx
// Hero section
<h1 className="text-7xl">Drawma</h1>
<p className="text-2xl">Tagline</p>

// Action cards: Stacked vertically
<div className="grid gap-6">
  <Card>Create Game</Card>
  <Card>Join Game</Card>
  <Card>Watch Game</Card>
</div>
```

**Key Decisions:**
- Cards stack vertically (1 column)
- Title is 60px (text-7xl) - still large but readable
- Buttons are full-width within cards
- Padding: p-6 (24px) on cards

#### Lobby
```tsx
// Header: Stacked
<div className="flex flex-col gap-4">
  <RoomCodeDisplay />
  <PhaseIndicator />
</div>

// Main content: Stacked
<div className="space-y-6">
  <Card>Player List (3 columns)</Card>
  <Card>Settings Panel</Card>
</div>
```

**Key Decisions:**
- Header elements stack vertically
- Player list: 3 columns (grid-cols-3)
- Settings panel below players (not sidebar)
- Start Game button full-width

#### Drawing Phase (Drawer View)
```tsx
// Prompt: Full-width
<Card>Prompt Display</Card>

// Canvas: Aspect-ratio preserves 16:9
<div className="aspect-video">
  <DrawingCanvas />
</div>

// Toolbar: Full-width below canvas
<DrawingToolbar />
```

**Key Decisions:**
- Canvas uses aspect-video (16:9) for consistent proportions
- Toolbar buttons arranged horizontally with sufficient spacing
- Brush size buttons: 4 across (adequate touch targets)

#### Guessing Phase
```tsx
// Drawing: Full-width
<Card>Drawing Display</Card>

// Answers: 1 column
<div className="grid grid-cols-1 gap-4">
  {answers.map(answer => <AnswerCard />)}
</div>
```

**Key Decisions:**
- Answer cards stack vertically (easier to read)
- Each card has full width for text
- Minimum 80px height maintains touch target

#### Avatar Creation
```tsx
// Stacked layout
<div className="space-y-6">
  <div>Canvas + Toolbar</div>
  <div>Name Input</div>
  <Button>Ready</Button>
</div>
```

**Key Decisions:**
- Canvas centered, max-width 300px
- Name input below canvas (not side-by-side)
- Large touch-friendly buttons


### Tablet (768px - 1024px)

**Strategy:** Multi-column where helpful, breathing room, larger text

#### Landing Page
```tsx
// Action cards: 3 columns
<div className="grid md:grid-cols-3 gap-6">
  <Card>Create</Card>
  <Card>Join</Card>
  <Card>Watch</Card>
</div>
```

**Key Decisions:**
- Cards in 3-column row (horizontal layout)
- Title scales up: text-8xl (96px)
- More padding: p-8 on cards

#### Lobby
```tsx
// Header: Horizontal
<div className="flex flex-row items-center justify-between">
  <RoomCodeDisplay />
  <PhaseIndicator />
</div>

// Main content: 70/30 split
<div className="grid lg:grid-cols-3 gap-6">
  <div className="lg:col-span-2">Player List</div>
  <div>Settings Sidebar</div>
</div>
```

**Key Decisions:**
- Header elements in a row
- Player list takes 2/3 width
- Settings sidebar takes 1/3 width
- Player grid: 5 columns (grid-cols-5)

#### Drawing Phase
```tsx
// Wider canvas area
<div className="aspect-video max-w-4xl">
  <DrawingCanvas />
</div>
```

**Key Decisions:**
- Canvas grows but maintains aspect ratio
- Max-width prevents canvas from being too large
- More space between UI elements

#### Guessing Phase
```tsx
// Answers: 2 columns
<div className="grid md:grid-cols-2 gap-4">
  {answers.map(answer => <AnswerCard />)}
</div>
```

**Key Decisions:**
- 2-column grid for answers
- Easier to scan than single column
- Still readable card text

#### Avatar Creation
```tsx
// Side-by-side layout
<div className="grid md:grid-cols-2 gap-8">
  <div>Canvas + Toolbar</div>
  <div>Name Input + Preview</div>
</div>
```

**Key Decisions:**
- Canvas on left, form on right
- Better use of horizontal space
- Form vertically centers


### Desktop (1024px+)

**Strategy:** Optimal layout, max-width containers, centered

#### Global Layout
```tsx
<GameLayout maxWidth="2xl">
  {/* Max width: 1536px */}
  {/* Centered on larger screens */}
</GameLayout>
```

**Key Decisions:**
- Content never exceeds 1536px (2xl)
- Centered on ultra-wide monitors
- Padding on sides prevents edge-hugging

#### Landing Page
```tsx
// Largest title
<h1 className="text-9xl">Drawma</h1>

// Cards with hover effects
<div className="grid md:grid-cols-3 gap-6">
  <Card className="hover:shadow-2xl">...</Card>
</div>
```

**Key Decisions:**
- Title at maximum size: 128px (text-9xl)
- Cards show hover effects (shadow lift)
- More generous spacing

#### Lobby
```tsx
// Player grid: 6 columns
<PlayerList className="lg:grid-cols-6" />

// Settings buttons: 2 columns
<div className="grid grid-cols-2 gap-2">
  <Button>3 Rounds</Button>
  <Button>5 Rounds</Button>
  ...
</div>
```

**Key Decisions:**
- Player avatars: 6 across (optimal density)
- Settings buttons maintain 2-column grid (readable labels)
- More vertical space between sections

#### Guessing Phase
```tsx
// Answers: 3 columns
<div className="grid lg:grid-cols-3 gap-6">
  {answers.map(answer => <AnswerCard />)}
</div>
```

**Key Decisions:**
- 3-column grid for answers (efficient scanning)
- Larger gap between cards (gap-6 instead of gap-4)
- Cards have more breathing room


---

## Component Responsive Behavior

### Typography Scaling

```tsx
// Display headings (hero, landing)
className="text-7xl md:text-8xl lg:text-9xl"
// 60px → 96px → 128px

// Page titles (in-game)
className="text-4xl md:text-5xl"
// 36px → 48px

// Section headings
className="text-3xl md:text-4xl"
// 30px → 36px

// Body text (mostly fixed)
className="text-base"
// 16px (all sizes)

// Body emphasis
className="text-lg"
// 18px (all sizes)
```

**Principle:** Headings scale up, body text stays readable at all sizes.

### Spacing Scaling

```tsx
// Vertical spacing between sections
className="space-y-6 lg:space-y-8"
// More space on desktop

// Card padding
className="p-6 md:p-8"
// More generous on larger screens

// Grid gaps
className="gap-4 lg:gap-6"
// Tighter on mobile, roomier on desktop
```

**Principle:** Mobile is compact, desktop has breathing room.

### Grid Columns

```tsx
// Player List
className="grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6"
// Progressively add columns as space allows

// Answer Cards (Guessing)
className="grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
// Start vertical, expand horizontal

// Landing Cards
className="grid md:grid-cols-3"
// Stacked on mobile, row on tablet+
```

**Principle:** Start with fewer columns, add as screen width permits.

### Button Sizing

```tsx
// Primary CTAs (all sizes)
<Button size="lg" className="w-full h-14">
// 56px height, full-width on mobile

// On larger screens, could be:
<Button size="lg" className="w-full md:w-auto h-14">
// Auto-width on desktop (fits content)
```

**Current implementation uses full-width buttons at all sizes, which is acceptable.**

### Canvas & Media

```tsx
// Drawing canvas
className="aspect-video w-full"
// Maintains 16:9 ratio, scales to container

// Avatar canvas
className="aspect-square w-full max-w-[300px]"
// 1:1 ratio, max 300px prevents too large
```

**Principle:** Use aspect-ratio to maintain proportions, max-width to prevent excessive size.


---

## Testing Strategy

### Required Devices

#### Mobile
- **iPhone SE (375×667)** - Smallest modern iPhone
- **iPhone 14 Pro (393×852)** - Current standard
- **iPhone 14 Pro Max (430×932)** - Large phone
- **Android (360×640)** - Small Android
- **Android (412×915)** - Standard Android

#### Tablet
- **iPad (768×1024)** - Portrait
- **iPad (1024×768)** - Landscape
- **iPad Pro 11" (834×1194)** - Larger tablet
- **Android tablet (800×1280)** - Standard tablet

#### Desktop
- **Small laptop (1366×768)** - Common laptop
- **MacBook (1440×900)** - Standard Mac
- **Desktop (1920×1080)** - Full HD monitor
- **Large desktop (2560×1440)** - QHD monitor

### Browser DevTools Testing

```bash
# Chrome DevTools → Responsive Mode
# Test these widths:
320px   # Very small phones
375px   # iPhone SE
390px   # iPhone 12/13
414px   # iPhone Plus
768px   # iPad portrait
1024px  # iPad landscape
1280px  # Desktop
1920px  # Full HD
```

### Orientation Testing

- Test both portrait and landscape on tablets
- Game should be playable in either orientation
- Canvas should adapt gracefully

### Zoom Testing (Accessibility)

Test at:
- 100% zoom (default)
- 150% zoom
- 200% zoom (WCAG requirement)
- 300% zoom
- 400% zoom (extreme)

**Goal:** No horizontal scrolling, all content accessible at 200% zoom.


---

## Common Responsive Issues & Solutions

### Issue: Text Too Small on Mobile
**Problem:** 14px (text-sm) is hard to read on small screens

**Solution:**
```tsx
// Bad
<p className="text-sm">This is too small</p>

// Good
<p className="text-base">This is readable</p>

// Or responsive
<p className="text-sm md:text-base">Scales up</p>
```

**Rule:** Body text should be 16px (text-base) minimum.

### Issue: Buttons Overlapping on Small Screens
**Problem:** Horizontal button groups run out of space

**Solution:**
```tsx
// Bad
<div className="flex gap-2">
  <Button>Very Long Text</Button>
  <Button>Another Long Button</Button>
</div>

// Good
<div className="flex flex-col md:flex-row gap-2">
  <Button className="w-full md:w-auto">Long Text</Button>
  <Button className="w-full md:w-auto">Long Button</Button>
</div>
```

**Rule:** Stack buttons vertically on mobile, horizontal on desktop.

### Issue: Canvas Not Responsive
**Problem:** Fixed-size canvas crops on small screens

**Solution:**
```tsx
// Bad
<canvas width="800" height="600" />

// Good
<div className="aspect-video w-full">
  <DrawingCanvas />
  {/* Canvas internally adapts to container */}
</div>
```

**Rule:** Use aspect-ratio and let canvas fill container.

### Issue: Grid Layouts Breaking
**Problem:** Too many columns on small screens

**Solution:**
```tsx
// Bad
<div className="grid grid-cols-6">
  {/* Too many columns on mobile! */}
</div>

// Good
<div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6">
  {/* Progressively adds columns */}
</div>
```

**Rule:** Start with 1-3 columns, add more at breakpoints.

### Issue: Horizontal Scroll Appearing
**Problem:** Content exceeds viewport width

**Solution:**
```tsx
// Check for:
1. Fixed widths (w-[500px]) instead of max-w-[500px]
2. Negative margins extending beyond container
3. Absolutely positioned elements off-screen
4. Padding not accounted for in width calculations

// Fix with:
<div className="max-w-full overflow-x-hidden">
```

**Rule:** Use max-width instead of width, test with DevTools.

### Issue: Touch Gestures Conflicting
**Problem:** Swipe to scroll vs. canvas drawing

**Solution:**
```tsx
// In DrawingCanvas
<canvas
  onTouchStart={(e) => {
    e.preventDefault() // Prevent scroll
    handleTouchStart(e)
  }}
  style={{ touchAction: 'none' }}
/>
```

**Rule:** Disable touch-action on canvas to prevent scroll interference.


---

## Responsive Design Checklist

### Layout
- [ ] Content stacks vertically on mobile
- [ ] Multi-column layouts appear at appropriate breakpoints
- [ ] Sidebars appear only on large screens or below content on mobile
- [ ] No horizontal scrolling at any breakpoint
- [ ] Max-width containers prevent excessive line lengths

### Typography
- [ ] Headings scale with breakpoints (text-4xl md:text-5xl)
- [ ] Body text is minimum 16px (text-base)
- [ ] Line lengths are 60-80 characters maximum
- [ ] Text is readable without zoom at all sizes

### Spacing
- [ ] Adequate padding on all screen sizes (min 16px)
- [ ] Vertical rhythm is consistent (space-y-*)
- [ ] Touch targets are minimum 44×44px
- [ ] Gaps between elements scale appropriately

### Images & Media
- [ ] Canvas maintains aspect ratio
- [ ] Images use max-width to prevent overflow
- [ ] Avatar images are responsive
- [ ] Video/canvas containers are fluid

### Navigation
- [ ] All navigation is accessible on mobile
- [ ] Tap targets are large enough (44px min)
- [ ] No hover-only interactions
- [ ] Buttons are full-width on mobile or have adequate size

### Performance
- [ ] No layout shift during load (CLS)
- [ ] Touch interactions feel instant
- [ ] Animations perform well on mobile
- [ ] No janky scrolling

### Testing
- [ ] Tested on iPhone SE (smallest)
- [ ] Tested on standard iPhone/Android
- [ ] Tested on tablet (portrait and landscape)
- [ ] Tested on desktop (various sizes)
- [ ] Tested at 200% zoom
- [ ] Tested in Chrome, Safari, Firefox


---

## Performance Considerations

### Mobile Performance

**Optimize:**
- Use `transform` and `opacity` for animations (GPU-accelerated)
- Lazy load images and heavy components
- Debounce canvas stroke updates
- Use `will-change` sparingly

**Avoid:**
- Heavy box-shadows on mobile
- Complex gradients (use solid colors or simpler gradients)
- Too many simultaneous animations
- Large images without optimization

### Touch Latency

**Goal:** <100ms response to touch

**Techniques:**
```tsx
// Use passive event listeners for scrolling
useEffect(() => {
  const handler = (e) => { /* ... */ }
  window.addEventListener('scroll', handler, { passive: true })
  return () => window.removeEventListener('scroll', handler)
}, [])

// Use CSS for simple hovers instead of JS
<Button className="active:scale-95 transition-transform" />
```

### Loading States

Mobile users on slow networks need clear loading feedback:

```tsx
// Show skeleton while loading
{isLoading ? <PlayerListSkeleton /> : <PlayerList />}

// Show spinner on buttons
<Button disabled={isLoading}>
  {isLoading ? <Spinner /> : 'Submit'}
</Button>
```


---

## Edge Cases

### Very Small Screens (<375px)

- Test on iPhone SE (2016) at 320px
- Reduce padding if needed: `p-4 sm:p-6`
- Consider smaller text: `text-3xl sm:text-4xl`

### Very Large Screens (>2560px)

- Use max-width containers (already doing this with 2xl)
- Consider even larger max-width for 4K: `max-w-7xl` (1280px)

### Portrait Tablets (768×1024)

- Should behave like large mobile, not desktop
- Test iPad in portrait mode specifically
- May need tablet-specific breakpoint

### Landscape Phones (667×375)

- Very wide but short
- Canvas may fill most of screen
- Consider fixed header that collapses

### Foldable Phones

- Treat like tablet when unfolded
- Respect aspect ratio changes
- Test on Samsung Galaxy Fold emulator


---

## Future Enhancements

1. **Container Queries**
   - When browser support improves
   - Component-level responsive design
   - Better than breakpoints for modular UI

2. **Fluid Typography**
   - Use clamp() for smooth scaling
   - `font-size: clamp(2rem, 5vw, 4rem)`

3. **Responsive Images**
   - srcset for avatar images
   - WebP with fallbacks
   - Lazy loading

4. **Progressive Web App**
   - Install on mobile home screen
   - Offline support
   - Native-like experience


---

## Resources

- [Tailwind Responsive Design Docs](https://tailwindcss.com/docs/responsive-design)
- [MDN Responsive Design](https://developer.mozilla.org/en-US/docs/Learn/CSS/CSS_layout/Responsive_Design)
- [Chrome DevTools Device Mode](https://developer.chrome.com/docs/devtools/device-mode/)
- [Can I Use - Browser Support](https://caniuse.com/)
- [BrowserStack - Real Device Testing](https://www.browserstack.com/)
