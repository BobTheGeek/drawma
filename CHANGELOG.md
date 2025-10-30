# Changelog

All notable changes to Drawma will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2024-10-28

### Initial Release

The first production-ready release of Drawma, a multiplayer drawing and guessing party game!

#### Added - Core Features

**Game Flow**
- Complete game loop with 7 phases (lobby → drawing → submitting → guessing → recap → final results)
- Configurable game settings (3-10 rounds, customizable timers)
- Automatic phase transitions with countdown timers
- Visual and audio warnings at 10 seconds remaining
- Smooth phase animations and transitions

**Multiplayer**
- Support for up to 30 simultaneous players
- Unlimited spectator mode for viewers
- Real-time player presence tracking
- Automatic player disconnection detection
- Reconnection support (rejoin mid-game)
- Host privileges and controls

**Drawing System**
- Full-featured HTML5 canvas drawing
- Three brush sizes (thin, medium, thick)
- Assigned color per player (30-color palette)
- Undo last stroke functionality
- Clear canvas option
- Touch support for mobile/tablet
- Real-time drawing sync to spectators

**Scoring System**
- Strategic three-way scoring:
  - Correct guess: +1000 points
  - Drawer per correct guess: +1000 points
  - Fake answer per fool: +500 points
- Live score tracking and updates
- Animated score reveals
- Final leaderboard with rankings
- Persistent scores across rounds

**Prompts**
- 200+ curated drawing prompts
- Three difficulty levels (easy, medium, hard)
- 50+ prompts per category
- Unique prompts per game session
- Funny and creative prompt selection
- Prompt validation system

**User Interface**
- Mobile-first responsive design
- Clean, playful visual design
- Avatar creation with drawing canvas
- Room code system (6-character codes)
- Player list with avatars and status
- Timer display with visual warnings
- Answer cards with hover effects
- Confetti celebration for winners

#### Added - Technical Features

**Frontend**
- React 18 with TypeScript
- Vite for fast development and builds
- Tailwind CSS + shadcn/ui components
- Framer Motion animations (bouncy, smooth, snappy springs)
- Zustand state management (4 stores: game, player, drawing, submission)
- Custom React hooks for reusable logic

**Backend & Services**
- Firebase Firestore for game data
- Firebase Realtime Database for drawing strokes
- Firebase Anonymous Authentication
- Firebase Hosting with CDN
- Comprehensive security rules
- Presence tracking service
- Reconnection service
- Prompt fetching service

**State Management**
- gameStore - Game state, phase, timer
- playerStore - Players, scores, local player
- drawingStore - Canvas state, strokes
- submissionStore - Fake answers, guesses

**Animations & Sound**
- 4 spring configurations (bouncy, smooth, snappy, gentle)
- Page transition animations
- Button press animations
- Score counting animations
- 7 sound effects (timer, submit, reveal, etc.)
- Mute toggle with localStorage persistence
- Volume control

**Testing**
- 150+ unit tests (Vitest)
- 90%+ code coverage on critical utilities
- E2E test framework (Playwright)
- Component tests (React Testing Library)
- CI/CD pipeline (GitHub Actions)
- Test fixtures and utilities

**Developer Experience**
- Full TypeScript coverage
- ESLint configuration
- Comprehensive documentation (10+ guides)
- API documentation with examples
- Architecture documentation
- Development setup guide
- Hot module replacement
- Firebase emulator support

#### Added - Documentation

**User Documentation**
- [README.md](/README.md) - Project overview and quick start
- [HOW_TO_PLAY.md](/docs/HOW_TO_PLAY.md) - Complete gameplay guide with tips and FAQ

**Developer Documentation**
- [DEVELOPMENT.md](/docs/DEVELOPMENT.md) - Setup and development workflow
- [ARCHITECTURE.md](/docs/ARCHITECTURE.md) - System design and technical decisions
- [API.md](/docs/API.md) - Complete API reference (stores, services, utilities)
- [TESTING.md](/docs/TESTING.md) - Testing guide and best practices
- [DEPLOYMENT.md](/docs/DEPLOYMENT.md) - Production deployment guide
- [FIREBASE_SETUP.md](/FIREBASE_SETUP.md) - Firebase configuration

**Design Documentation**
- [DESIGN_SYSTEM.md](/docs/DESIGN_SYSTEM.md) - Color, typography, spacing, animations
- [COMPONENT_GUIDE.md](/docs/COMPONENT_GUIDE.md) - Component usage patterns
- [ACCESSIBILITY_REPORT.md](/docs/ACCESSIBILITY_REPORT.md) - WCAG compliance audit
- [RESPONSIVE_DESIGN.md](/docs/RESPONSIVE_DESIGN.md) - Mobile-first guidelines

**Prompt Documentation**
- [PROMPT_GUIDELINES.md](/docs/PROMPT_GUIDELINES.md) - Guidelines for adding prompts
- [PROMPT_CATALOG.md](/docs/PROMPT_CATALOG.md) - Complete prompt listing
- [PROMPT_EXAMPLES.md](/docs/PROMPT_EXAMPLES.md) - Example prompts by category

**Contribution Documentation**
- [CONTRIBUTING.md](/CONTRIBUTING.md) - Contribution guidelines
- [CHANGELOG.md](/CHANGELOG.md) - This file

#### Security

**Firebase Security Rules**
- Authentication required for all operations
- 30-player limit enforced
- Host-only game settings modifications
- Players can only update own data
- Score validation (non-negative, increment-only)
- Name length validation (1-20 characters)
- Prompts are read-only

**Client-Side Security**
- Input sanitization
- Room code validation
- Anonymous authentication (no PII)
- Session data in localStorage only

#### Performance

**Optimizations**
- Tree-shaking with Vite
- Code splitting for features
- Firebase modular SDK (smaller bundle)
- Efficient Zustand selectors
- GPU-accelerated animations
- Canvas rendering optimizations
- Lazy loading for heavy components
- Image compression for avatars

**Bundle Size**
- Production build: ~450KB (gzipped)
- Initial load: < 2 seconds on 3G
- Lighthouse score: 95+ performance

#### Accessibility

**WCAG AA Compliance**
- Keyboard navigation support
- ARIA labels on interactive elements
- Proper heading hierarchy
- Color contrast ratios meet AA standards
- Touch target sizes (44x44px minimum)
- Focus indicators
- Screen reader support
- Reduced motion support (respects prefers-reduced-motion)

#### Browser Support

- Chrome/Edge 100+
- Firefox 100+
- Safari 15+
- Mobile Safari (iOS 15+)
- Chrome Mobile (Android)

#### Known Limitations

- No eraser tool (intentional design choice)
- Single color per player (assigned automatically)
- 30 player maximum (Firebase/performance constraint)
- No host kick/ban functionality (v1.0)
- Anonymous auth only (no persistent accounts)
- Prompt reuse across different sessions is allowed

#### Statistics

- **Total Lines of Code:** ~15,000+
- **Components:** 50+
- **Services:** 7 Firebase services
- **Stores:** 4 Zustand stores
- **Tests:** 150+ unit tests
- **Prompts:** 200+ drawing prompts
- **Documentation Pages:** 15+ guides
- **Code Coverage:** 90%+ on critical paths

---

## [Unreleased]

### Planned for v1.1

- Player accounts and profiles (optional)
- Game history and statistics
- Global leaderboards
- Custom prompt packs
- Social sharing features
- Friend lists
- Private games

### Planned for v2.0

- Team mode
- Tournament system
- AI-generated prompts
- Replay system
- Advanced moderation tools
- Custom avatars and themes
- Achievements and badges
- Translations (i18n)

---

## Version History

- **1.0.0** (2024-10-28) - Initial production release
- **0.0.1** - Development versions (not released)

---

## Contributing

See [CONTRIBUTING.md](/CONTRIBUTING.md) for guidelines on contributing to Drawma.

## Links

- **Repository:** [github.com/yourusername/drawma](https://github.com/yourusername/drawma)
- **Issues:** [github.com/yourusername/drawma/issues](https://github.com/yourusername/drawma/issues)
- **Documentation:** [/docs](/docs)

---

**Legend:**
- `Added` - New features
- `Changed` - Changes to existing functionality
- `Deprecated` - Soon-to-be removed features
- `Removed` - Removed features
- `Fixed` - Bug fixes
- `Security` - Security improvements
