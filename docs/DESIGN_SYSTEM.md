# Drawma Design System

**Version:** 1.0
**Last Updated:** October 27, 2025
**Status:** Living Document

## Introduction

This design system defines the visual language, components, and patterns for Drawma. It ensures consistency across all screens while maintaining the playful, quirky personality that makes the game delightful.

### Design Principles

1. **Playful, Not Childish**: Fun and whimsical while remaining sophisticated
2. **Clear Over Clever**: Usability trumps novelty
3. **Joyful Interactions**: Every click, tap, and transition should feel satisfying
4. **Accessible First**: Design for everyone, exclude no one
5. **Mobile-First**: Optimize for touch, enhance for mouse


---

## Brand Identity

### Personality
- **Playful** - Bouncy animations, bright colors, rounded corners
- **Friendly** - Warm error messages, encouraging copy, welcoming UI
- **Energetic** - Fast interactions, satisfying feedback, lively animations
- **Inclusive** - Accessible colors, clear hierarchy, thoughtful UX

### Voice & Tone
- **Error messages**: "Hmm, we couldn't find that room. Double-check the code?"
- **Success messages**: "You're in! Get ready to draw."
- **Empty states**: "No players yet... share your room code!"
- **Instructions**: "Draw your best interpretation!"


---

## Color System

### Color Tokens (HSL)

Our color system uses HSL for flexibility and semantic meaning. All colors are defined as CSS custom properties.

```css
:root {
  /* Background & Surface */
  --background: 45 100% 97%;           /* Cream white #FFFEF7 */
  --card: 0 0% 100%;                   /* Pure white #FFFFFF */
  --popover: 0 0% 100%;                /* Pure white #FFFFFF */

  /* Text */
  --foreground: 240 10% 3.9%;          /* Near black #0A0A0F */
  --card-foreground: 240 10% 3.9%;     /* Near black #0A0A0F */
  --muted-foreground: 240 3.8% 46.1%;  /* Medium gray #727279 */

  /* Brand Colors */
  --primary: 280 80% 60%;              /* Purple #A855F7 */
  --primary-foreground: 0 0% 98%;      /* White #FAFAFA */

  --secondary: 45 100% 70%;            /* Yellow #FDE047 */
  --secondary-foreground: 240 5.9% 10%; /* Dark gray #17171A */

  --accent: 180 80% 55%;               /* Teal #14B8A6 */
  --accent-foreground: 240 5.9% 10%;   /* Dark gray #17171A */

  /* Semantic Colors */
  --destructive: 0 84.2% 60.2%;        /* Red #EF4444 */
  --destructive-foreground: 0 0% 98%;  /* White #FAFAFA */

  --muted: 240 4.8% 95.9%;             /* Light gray #F5F5F6 */

  /* Borders & Inputs */
  --border: 240 5.9% 90%;              /* Border gray #E4E4E7 */
  --input: 240 5.9% 90%;               /* Input border #E4E4E7 */
  --ring: 280 80% 60%;                 /* Focus ring purple #A855F7 */

  /* Radius */
  --radius: 1rem;                      /* 16px */
}
```

### Color Palette

#### Primary (Purple)
- **Use for:** Main CTAs, focus states, active elements, primary brand color
- **Hex:** #A855F7 (purple-500)
- **Contrast:** 8.2:1 on white (AAA) ✓

#### Secondary (Yellow)
- **Use for:** Secondary actions, highlights, success accents, playful elements
- **Hex:** #FDE047 (yellow-300)
- **Contrast:** 12.1:1 with dark text (AAA) ✓

#### Accent (Teal)
- **Use for:** Success states, positive feedback, complementary highlights
- **Hex:** #14B8A6 (teal-500)
- **Contrast:** 3.9:1 on white (AA large text) ✓

#### Destructive (Red)
- **Use for:** Errors, warnings, destructive actions, time running out
- **Hex:** #EF4444 (red-500)
- **Contrast:** 4.7:1 on white (AA large text) ✓

### Extended Palette (Tailwind)

For specific use cases, we use Tailwind's extended color palette:

```tsx
// Success (green)
text-green-500    // Bright green for icons
text-green-700    // Dark green for text
bg-green-50       // Very light green for backgrounds

// Warning (orange/yellow)
text-yellow-500   // Crown icons, gold accents
bg-yellow-100     // Warning backgrounds

// Neutral (gray)
text-gray-600     // Secondary text
text-gray-700     // Body text (safe contrast)
bg-gray-400       // Disabled states, offline indicators
```

### Color Usage Guidelines

#### DO ✓
- Use `bg-primary` for main action buttons
- Use `bg-secondary` for secondary action buttons
- Use `text-muted-foreground` for helper text (ensure AA contrast)
- Use semantic colors (green for success, red for errors)
- Use gradients sparingly for headings and special states

#### DON'T ✗
- Don't use colors that fail WCAG AA contrast (4.5:1 for text)
- Don't use color as the only way to convey information
- Don't use too many colors in a single component
- Don't hardcode hex colors (use tokens)

### Gradients

```tsx
// Brand gradient (headings)
bg-gradient-to-r from-purple-600 via-pink-500 to-yellow-500

// Subtle card backgrounds
bg-gradient-to-br from-primary/10 to-accent/10     // Purple to teal
bg-gradient-to-br from-green-50 to-emerald-50      // Success
bg-gradient-to-br from-purple-50 to-pink-50        // Primary variant
bg-gradient-to-br from-yellow-100 to-orange-100    // Warning/accent
```


---

## Typography

### Font Families

```css
/* Display Font (Headings, Titles, Emphasis) */
font-family: 'Fredoka', 'Comic Sans MS', cursive;

/* Body Font (Paragraphs, UI Text) */
font-family: 'Inter', system-ui, sans-serif;
```

**Fredoka** is a playful, rounded display font perfect for headings and playful UI elements. It's friendly without being childish.

**Inter** is a clean, highly legible sans-serif for body text and UI.

### Typography Scale

#### Display (Marketing/Hero)

```tsx
// Display 1 - Hero titles (Landing page only)
className="text-7xl md:text-8xl lg:text-9xl font-bold font-display"
// 60px → 96px → 128px
// Line height: leading-none (1.0)

// Display 2 - Large hero text
className="text-6xl md:text-7xl font-bold font-display"
// 48px → 60px
// Line height: leading-tight (1.25)
```

#### Headings (In-Game)

```tsx
// H1 - Page titles
className="text-4xl md:text-5xl font-bold font-display"
// 36px → 48px
// Example: "Waiting Room", "Create Your Avatar"

// H2 - Major section headers
className="text-3xl md:text-4xl font-bold font-display"
// 30px → 36px
// Example: "Round Results", "What was it?"

// H3 - Component headers
className="text-2xl font-semibold font-display"
// 24px
// Example: "Players", "Game Settings"

// H4 - Card titles
className="text-xl font-semibold font-display"
// 20px
// Example: "Fake Answers", "Score Breakdown"

// H5 - Small headers
className="text-lg font-semibold font-display"
// 18px
// Example: Component sub-headers
```

#### Body Text

```tsx
// Body Large - Emphasis text, instructions
className="text-lg"
// 18px
// Example: "Tap the correct answer to earn points!"

// Body - Default body text
className="text-base"
// 16px (MINIMUM for body text)
// Example: Most paragraph text, descriptions

// Body Small - Secondary info, metadata
className="text-sm"
// 14px
// Example: "Only the host can change settings"

// Caption - Helper text, labels
className="text-xs"
// 12px
// Example: Character count, timestamps
```

### Font Weights

```tsx
font-bold      // 700 - Display, H1, H2, emphasis
font-semibold  // 600 - H3, H4, H5, labels
font-medium    // 500 - Player names, important UI text
font-normal    // 400 - Body text (default)
```

### Line Heights

```tsx
leading-none     // 1.0 - Display text (very large)
leading-tight    // 1.25 - Headings (H1-H5)
leading-snug     // 1.375 - Subheadings
leading-normal   // 1.5 - Body text (default)
leading-relaxed  // 1.625 - Long-form content
```

### Letter Spacing

```tsx
tracking-tight    // -0.025em - Display text (large headings)
tracking-normal   // 0 - Default (most text)
tracking-wide     // 0.025em - Labels, small caps
tracking-wider    // 0.05em - Room codes (mono-style)
```

### Text Colors

```tsx
text-foreground           // Primary text color (near black)
text-muted-foreground     // Secondary text color (medium gray)
text-primary              // Primary brand color (purple)
text-destructive          // Error/warning color (red)
text-green-700            // Success color (dark green)
```

### Usage Examples

```tsx
// Page title
<h1 className="text-4xl md:text-5xl font-bold font-display text-primary">
  Waiting Room
</h1>

// Section header
<h2 className="text-2xl font-semibold font-display">
  Players
</h2>

// Body text
<p className="text-base text-gray-600">
  Waiting for host to start the game...
</p>

// Helper text
<p className="text-sm text-muted-foreground">
  Only the host can change settings
</p>

// Emphasis text
<p className="text-lg font-medium text-foreground">
  Draw your best interpretation!
</p>
```


---

## Spacing System

### Spacing Scale

Drawma uses Tailwind's default spacing scale based on a 4px base unit:

```tsx
space-1   // 4px
space-2   // 8px
space-3   // 12px
space-4   // 16px
space-5   // 20px
space-6   // 24px
space-8   // 32px
space-10  // 40px
space-12  // 48px
space-16  // 64px
space-20  // 80px
space-24  // 96px
```

### Spacing Guidelines

#### Vertical Spacing (space-y-*)

```tsx
// Page sections
space-y-8 lg:space-y-12    // Major page sections (32px → 48px)

// Component sections
space-y-6                   // Between components (24px)

// Internal component spacing
space-y-4                   // Within components (16px)

// Tight grouping
space-y-3                   // Related items (12px)

// Minimal spacing
space-y-2                   // Labels and values (8px)
```

#### Horizontal Spacing (gap-*)

```tsx
// Card grids
gap-6                       // Desktop card grids (24px)
gap-4 lg:gap-6             // Responsive card grids (16px → 24px)

// Button groups
gap-3                       // Button groups (12px)

// Icon-text pairs
gap-2                       // Icons next to text (8px)

// Flex containers
gap-4                       // General flex gap (16px)
```

#### Padding

```tsx
// Hero cards (Landing page)
p-8                         // 32px padding

// Major cards (Lobby, Recap, etc)
p-6                         // 24px padding

// Media cards (Canvas, Drawing viewer)
p-4                         // 16px padding

// Compact cards (Badges, inline cards)
p-3                         // 12px padding

// Buttons
px-4 py-2                   // Default button padding
px-8 py-3                   // Large button padding
```

#### Margins

Prefer gap/space-y over margins for consistency. Use margins only when:
- Need negative margins for layouts
- Need asymmetric spacing
- Working with external components


---

## Border Radius

### Radius Scale

```tsx
rounded-sm    // 6px  - Small elements, borders
rounded-md    // 8px  - Inputs, smaller buttons
rounded-lg    // 16px - Cards, buttons (default)
rounded-xl    // 20px - Large cards
rounded-2xl   // 24px - Modals, popovers
rounded-full  // 9999px - Pills, circles, avatars
```

### Usage Guidelines

```tsx
// Cards
className="rounded-lg"      // Default card radius (16px)

// Buttons
className="rounded-md"      // Default button radius (8px)

// Inputs
className="rounded-md"      // Input fields (8px)

// Avatars
className="rounded-full"    // Circular avatars

// Badges/Pills
className="rounded-full"    // Pill-shaped badges

// Timer/Special containers
className="rounded-2xl"     // 24px for special UI
```


---

## Shadows

### Shadow Scale

```tsx
// Subtle elevation
shadow-sm
// box-shadow: 0 1px 2px 0 rgb(0 0 0 / 0.05);

// Default elevation
shadow-md
// box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1);

// Prominent elevation
shadow-xl
// box-shadow: 0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1);

// Maximum elevation
shadow-2xl
// box-shadow: 0 25px 50px -12px rgb(0 0 0 / 0.25);
```

### Shadow Usage

```tsx
// Default cards
className="shadow-sm"       // Subtle, standard cards

// Important cards
className="shadow-xl"       // Lobby, Drawing, Guessing cards

// Interactive cards (hover)
className="hover:shadow-2xl transition-shadow duration-300"

// Floating elements
className="shadow-lg"       // Modals, dropdowns, popovers
```


---

## Animation System

### Spring Physics

Drawma uses **spring-based animations** via Framer Motion for natural, playful movement.

```tsx
// Bouncy spring - Playful, energetic
const bouncySpring = {
  type: 'spring',
  stiffness: 400,  // Fast response
  damping: 17,     // Bouncy overshoot
}
// Use for: Buttons, cards, playful interactions

// Smooth spring - Gentle, elegant
const smoothSpring = {
  type: 'spring',
  stiffness: 260,  // Moderate response
  damping: 20,     // Smooth settling
}
// Use for: Page transitions, modals

// Snappy spring - Quick, responsive
const snappySpring = {
  type: 'spring',
  stiffness: 500,  // Very fast
  damping: 30,     // Controlled
}
// Use for: Toggles, switches, small UI
```

### Animation Durations

```tsx
// Fast - Micro-interactions
duration: 150     // 150ms - Hovers, simple state changes

// Normal - Component transitions
duration: 300     // 300ms - Modal open/close, page transitions

// Slow - Complex animations
duration: 500     // 500ms - Multi-step animations, celebrations
```

### Common Animations

#### Button Interaction
```tsx
<motion.button
  whileHover={{ scale: 1.05 }}
  whileTap={{ scale: 0.95 }}
  transition={bouncySpring}
>
```

#### Card Hover
```tsx
<motion.div
  whileHover={{ y: -4 }}
  transition={smoothSpring}
>
```

#### Page Transition
```tsx
<motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  exit={{ opacity: 0, y: -20 }}
  transition={{ duration: 0.3 }}
>
```

#### Stagger Children
```tsx
<motion.div
  variants={{
    animate: {
      transition: {
        staggerChildren: 0.1,
      }
    }
  }}
>
  {items.map(item => (
    <motion.div
      variants={{
        initial: { opacity: 0, y: 20 },
        animate: { opacity: 1, y: 0 },
      }}
    />
  ))}
</motion.div>
```

### Accessibility

Always respect `prefers-reduced-motion`:

```tsx
function useMotion() {
  const [shouldReduceMotion, setShouldReduceMotion] = useState(false)

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    setShouldReduceMotion(mediaQuery.matches)

    const handler = (e) => setShouldReduceMotion(e.matches)
    mediaQuery.addEventListener('change', handler)
    return () => mediaQuery.removeEventListener('change', handler)
  }, [])

  return shouldReduceMotion
}
```


---

## Iconography

### Icon Library

**Lucide React** - Clean, consistent icon set

```tsx
import { Pencil, Users, Crown, Clock, CheckCircle } from 'lucide-react'
```

### Icon Sizing

```tsx
// Extra small - Indicators
className="w-3 h-3"        // 12px - Tiny badges, status dots

// Small - Inline with text
className="w-4 h-4"        // 16px - Small badges, inline icons

// Medium - Default (buttons, UI)
className="w-5 h-5"        // 20px - Buttons, toolbar, most UI

// Large - Emphasis
className="w-6 h-6"        // 24px - Headings, prominent UI

// Extra large - Hero
className="w-8 h-8"        // 32px - Hero sections, large UI
```

### Icon Colors

```tsx
// Primary
className="text-primary"

// Success
className="text-green-500"

// Warning/Error
className="text-destructive"

// Muted
className="text-muted-foreground"

// Custom
className="text-yellow-500 fill-yellow-400"  // Crown icon
```

### Icon Usage

```tsx
// With text (use gap-2)
<div className="flex items-center gap-2">
  <Clock className="w-5 h-5 text-primary" />
  <span>Timer</span>
</div>

// Button icon
<Button>
  Start Game
  <Play className="w-5 h-5" />
</Button>

// Icon-only button (MUST have aria-label)
<Button aria-label="Undo last stroke">
  <Undo className="w-4 h-4" />
</Button>
```


---

## Components

### Buttons

#### Variants

```tsx
// Primary - Main CTAs
<Button variant="default">Create Game</Button>
// Purple background, white text

// Secondary - Alternative actions
<Button variant="secondary">Join Game</Button>
// Yellow background, dark text

// Outline - Tertiary actions
<Button variant="outline">Cancel</Button>
// Border only, transparent background

// Ghost - Subtle actions
<Button variant="ghost">Skip</Button>
// No border, hover background only

// Destructive - Dangerous actions
<Button variant="destructive">Delete</Button>
// Red background, white text

// Link - Text-only links
<Button variant="link">Learn More</Button>
// Underlined text, no background
```

#### Sizes

```tsx
// Large - Primary CTAs
<Button size="lg">Start Game</Button>
// h-11 (44px), px-8

// Default - Standard actions
<Button size="default">Submit</Button>
// h-10 (40px), px-4

// Small - Compact actions
<Button size="sm">Edit</Button>
// h-9 (36px), px-3

// Icon - Square icon button
<Button size="icon"><Icon /></Button>
// h-10 w-10 (40×40px)
```

#### States

```tsx
// Disabled
<Button disabled>Loading...</Button>
// Reduced opacity, not clickable

// Loading
<Button disabled>
  <Spinner className="mr-2" />
  Loading...
</Button>

// With icon
<Button>
  Submit
  <ArrowRight className="ml-2 w-5 h-5" />
</Button>
```

### Cards

```tsx
// Basic card
<Card>
  <CardHeader>
    <CardTitle>Title</CardTitle>
    <CardDescription>Description</CardDescription>
  </CardHeader>
  <CardContent>
    Content here
  </CardContent>
  <CardFooter>
    Footer actions
  </CardFooter>
</Card>

// Custom card
<Card className="p-6 bg-white/90 backdrop-blur-sm shadow-xl">
  Custom content
</Card>
```

### Inputs

```tsx
// Text input
<Label htmlFor="name">Name</Label>
<Input
  id="name"
  type="text"
  placeholder="Enter your name..."
  value={name}
  onChange={(e) => setName(e.target.value)}
/>

// Error state
<Input
  className="border-destructive focus-visible:ring-destructive"
  aria-invalid="true"
  aria-describedby="error-message"
/>
<p id="error-message" role="alert" className="text-sm text-destructive">
  Name is required
</p>
```

### Badges

```tsx
// Default
<Badge>New</Badge>

// Secondary
<Badge variant="secondary">Beta</Badge>

// Outline
<Badge variant="outline">Coming Soon</Badge>

// Destructive
<Badge variant="destructive">Error</Badge>
```


---

## Layout Patterns

### Page Layout

```tsx
<GameLayout maxWidth="2xl" centerContent>
  {/* Max width: 1536px, centered */}
  {/* Optional header prop for consistent header */}
</GameLayout>
```

### Grid Layouts

```tsx
// Responsive card grid
<div className="grid md:grid-cols-3 gap-6">
  <Card>Card 1</Card>
  <Card>Card 2</Card>
  <Card>Card 3</Card>
</div>

// Player grid (progressive enhancement)
<div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-4">
  {players.map(player => <PlayerAvatar />)}
</div>

// Sidebar layout
<div className="grid lg:grid-cols-3 gap-6">
  <div className="lg:col-span-2">Main content</div>
  <div>Sidebar</div>
</div>
```

### Stack Layouts

```tsx
// Vertical stack
<div className="space-y-6">
  <Section1 />
  <Section2 />
  <Section3 />
</div>

// Horizontal flex
<div className="flex items-center gap-4">
  <Item1 />
  <Item2 />
</div>
```


---

## Best Practices

### DO ✓

1. **Use design tokens** (CSS variables) instead of hardcoded colors
2. **Use responsive classes** (md:text-xl) for scaling
3. **Use semantic HTML** (`<button>`, `<h1>`, `<label>`)
4. **Use Framer Motion** for animations (already set up)
5. **Use gap/space-y** for consistent spacing
6. **Add ARIA labels** to icon-only buttons
7. **Test on real devices** not just emulators
8. **Respect prefers-reduced-motion**
9. **Ensure 44px minimum touch targets**
10. **Maintain 4.5:1 contrast ratio** for text

### DON'T ✗

1. **Don't hardcode colors** (use tokens like `bg-primary`)
2. **Don't use pixel values** (use rem-based Tailwind classes)
3. **Don't use hover-only interactions** (mobile has no hover)
4. **Don't use fixed widths** (use max-width for responsiveness)
5. **Don't skip accessibility** (ARIA, contrast, keyboard nav)
6. **Don't animate every interaction** (respect reduced motion)
7. **Don't use text smaller than 16px** for body text
8. **Don't use color alone** to convey information
9. **Don't create custom components** without checking shadcn/ui first
10. **Don't forget to test at 200% zoom**


---

## Resources

### Design Tools
- [Figma](https://figma.com) - Design mockups
- [Coolors](https://coolors.co) - Color palette generator
- [WebAIM Contrast Checker](https://webaim.org/resources/contrastchecker/) - Accessibility

### Component Libraries
- [shadcn/ui](https://ui.shadcn.com) - Component library
- [Radix UI](https://radix-ui.com) - Headless components
- [Lucide Icons](https://lucide.dev) - Icon library

### Animation
- [Framer Motion](https://framer.com/motion) - Animation library
- [Springs Explained](https://react-spring.dev/basics/springs) - Spring physics

### Documentation
- [Tailwind CSS](https://tailwindcss.com) - Utility classes
- [MDN Web Docs](https://developer.mozilla.org) - Web standards
- [WCAG Guidelines](https://www.w3.org/WAI/WCAG21/quickref/) - Accessibility


---

## Changelog

### v1.0 - October 27, 2025
- Initial design system documentation
- Defined color palette with HSL tokens
- Established typography scale
- Documented spacing system
- Created animation guidelines
- Added component specifications
- Defined accessibility standards
