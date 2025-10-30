# Drawma

> A hilarious multiplayer drawing and guessing party game built with React, TypeScript, and Firebase

[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-blue)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18.3-61dafb)](https://reactjs.org/)
[![Firebase](https://img.shields.io/badge/Firebase-11.0-orange)](https://firebase.google.com/)
[![License](https://img.shields.io/badge/License-MIT-green)](./LICENSE)

## What is Drawma?

Drawma is a web-based multiplayer party game where players take turns drawing prompts while others try to guess what they're drawing. But here's the twist: before guessing, everyone submits FAKE answers to fool other players!

**The Fun:**
- Draw ridiculous prompts like "A penguin teaching yoga" or "A dragon afraid of heights"
- Submit clever fake answers to trick your friends
- Earn points for correct guesses AND fooling others
- Up to 30 players can join, with unlimited spectators

**Points System:**
- Guess correctly: **+1000 points**
- Your drawing gets correct guesses: **+1000 points per correct guesser**
- Your fake answer fools someone: **+500 points per person fooled**

## Quick Start

### For Players

1. Go to your deployed Drawma instance
2. Click **Create Game** or **Join Game** (enter room code)
3. Draw your avatar and enter your name
4. Wait for players, then **Start Game**
5. Have fun!

### For Developers

```bash
# Clone the repository
git clone https://github.com/yourusername/drawma.git
cd drawma

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your Firebase config (see FIREBASE_SETUP.md)

# Seed the prompts database
npm run seed

# Run development server
npm run dev

# Open http://localhost:5173
```

See [DEVELOPMENT.md](/docs/DEVELOPMENT.md) for detailed setup instructions.

## Features

### Gameplay
- **Multiplayer Fun** - Up to 30 players + unlimited spectators
- **Strategic Scoring** - Multiple ways to earn points (1000/1000/500)
- **Smart Prompts** - 200+ curated drawing prompts across 3 difficulty levels
- **Real-Time Sync** - Watch drawings appear in real-time
- **Reconnection** - Rejoin if disconnected without losing progress

### User Experience
- **Mobile-First** - Works perfectly on phones, tablets, and desktop
- **Canvas Drawing** - Smooth drawing with touch and mouse support
- **Sound Effects** - Playful audio feedback throughout the game
- **Animations** - Delightful spring animations for a polished feel
- **Accessible** - WCAG AA compliant with keyboard navigation

### Technical
- **Real-Time Database** - Firebase Realtime Database for drawing strokes
- **Cloud Firestore** - Game state, players, and scoring
- **Anonymous Auth** - Jump in and play immediately
- **Type Safety** - Fully typed with TypeScript
- **Well Tested** - 150+ unit tests with 90%+ coverage

## Documentation

### For Players
- **[How to Play](/docs/HOW_TO_PLAY.md)** - Complete game rules, scoring, and strategy tips

### For Developers
- **[Development Setup](/docs/DEVELOPMENT.md)** - Getting started with local development
- **[Architecture](/docs/ARCHITECTURE.md)** - System design and technical decisions
- **[API Documentation](/docs/API.md)** - Services, stores, and component APIs
- **[Testing Guide](/docs/TESTING.md)** - Running and writing tests
- **[Design System](/docs/DESIGN_SYSTEM.md)** - UI components and design patterns

### For Contributors
- **[Contributing Guide](/CONTRIBUTING.md)** - How to contribute to Drawma
- **[Prompt Guidelines](/docs/PROMPT_GUIDELINES.md)** - Adding new drawing prompts
- **[Code Style](/docs/COMPONENT_GUIDE.md)** - Component patterns and best practices

### Deployment & Operations
- **[Firebase Setup](/FIREBASE_SETUP.md)** - Backend configuration and deployment
- **[Deployment Guide](/docs/DEPLOYMENT.md)** - Production deployment instructions

## Tech Stack

### Frontend
- **[React](https://reactjs.org/)** 18.3 - UI framework
- **[TypeScript](https://www.typescriptlang.org/)** 5.6 - Type safety
- **[Vite](https://vitejs.dev/)** - Build tool and dev server
- **[Tailwind CSS](https://tailwindcss.com/)** - Utility-first styling
- **[shadcn/ui](https://ui.shadcn.com/)** - Accessible component library
- **[Framer Motion](https://www.framer.com/motion/)** - Animation library
- **[Zustand](https://github.com/pmndrs/zustand)** - State management

### Backend
- **[Firebase Firestore](https://firebase.google.com/docs/firestore)** - Game data and state
- **[Firebase Realtime Database](https://firebase.google.com/docs/database)** - Drawing stroke sync
- **[Firebase Authentication](https://firebase.google.com/docs/auth)** - Anonymous auth
- **[Firebase Hosting](https://firebase.google.com/docs/hosting)** - Static hosting

### Testing & Quality
- **[Vitest](https://vitest.dev/)** - Unit testing framework
- **[Playwright](https://playwright.dev/)** - End-to-end testing
- **[React Testing Library](https://testing-library.com/react)** - Component testing
- **[GitHub Actions](https://github.com/features/actions)** - CI/CD pipeline

## Project Structure

```
drawma/
├── src/
│   ├── components/         # Reusable UI components
│   │   ├── ui/            # shadcn/ui base components
│   │   ├── game/          # Game-specific components
│   │   └── common/        # Shared components
│   ├── features/          # Feature-specific screens
│   │   ├── landing/       # Landing page
│   │   ├── avatar/        # Avatar creation
│   │   ├── lobby/         # Waiting room
│   │   ├── gameplay/      # Game phases (draw/submit/guess/recap)
│   │   ├── spectator/     # Spectator view
│   │   └── draw/          # Drawing canvas components
│   ├── lib/               # Utilities and helpers
│   │   ├── utils.ts       # General utilities
│   │   ├── gameLogic.ts   # Game rules and scoring
│   │   ├── sounds.ts      # Sound system
│   │   ├── animations.ts  # Animation configurations
│   │   └── prompts.ts     # Prompt selection logic
│   ├── stores/            # Zustand state stores
│   │   ├── gameStore.ts   # Game state and phase
│   │   ├── playerStore.ts # Player data and scoring
│   │   ├── drawingStore.ts# Canvas state and strokes
│   │   └── submissionStore.ts # Answers and guesses
│   ├── services/          # Firebase services
│   │   ├── auth.ts        # Authentication
│   │   ├── firestore.ts   # Firestore operations
│   │   ├── realtime.ts    # Realtime Database
│   │   ├── prompts.ts     # Prompt fetching
│   │   ├── presence.ts    # Connection tracking
│   │   └── reconnection.ts# Reconnection logic
│   ├── types/             # TypeScript type definitions
│   ├── hooks/             # Custom React hooks
│   └── data/              # Static data (prompts)
├── docs/                  # Documentation
├── tests/                 # Test files
│   ├── fixtures/          # Test data
│   ├── utils/             # Test utilities
│   └── e2e/               # E2E tests
├── scripts/               # Build and deployment scripts
├── .github/               # GitHub workflows
└── coverage/              # Test coverage reports
```

## Getting Started

### Prerequisites

- **Node.js** 18+ and npm
- **Firebase account** (free tier works fine)
- **Git** for version control

### Installation

1. **Clone and install:**
   ```bash
   git clone https://github.com/yourusername/drawma.git
   cd drawma
   npm install
   ```

2. **Firebase setup:**
   - Follow [FIREBASE_SETUP.md](/FIREBASE_SETUP.md) to create a Firebase project
   - Create `.env` file with your Firebase credentials
   - Deploy security rules

3. **Seed database:**
   ```bash
   npm run seed
   ```

4. **Run development server:**
   ```bash
   npm run dev
   ```

5. **Open your browser:**
   Navigate to `http://localhost:5173`

## Available Commands

```bash
# Development
npm run dev              # Start development server
npm run build            # Build for production
npm run preview          # Preview production build

# Testing
npm test                 # Run unit tests
npm test -- --coverage   # Run tests with coverage
npm run test:e2e         # Run E2E tests

# Database
npm run seed             # Seed prompts to Firebase
npm run validate-prompts # Validate prompt data

# Code Quality
npm run lint             # Lint code
```

## Contributing

We welcome contributions! Whether you're fixing bugs, adding features, or improving documentation, your help is appreciated.

Please see [CONTRIBUTING.md](/CONTRIBUTING.md) for:
- Code of conduct
- Development workflow
- Coding standards
- Pull request process
- How to add prompts

## Testing

Drawma has a comprehensive test suite:

- **150+ unit tests** covering utilities, game logic, and scoring
- **90%+ code coverage** on critical paths
- **E2E tests** for complete game flows
- **CI/CD integration** with GitHub Actions

See [TESTING.md](/docs/TESTING.md) for details on running and writing tests.

## License

This project is licensed under the MIT License - see the [LICENSE](./LICENSE) file for details.

## Roadmap

### Version 1.0 (Current)
- ✅ Core gameplay (draw, submit, guess, score)
- ✅ Multiplayer support (30 players + spectators)
- ✅ Real-time drawing sync
- ✅ Mobile-responsive design
- ✅ Sound effects and animations
- ✅ Reconnection handling
- ✅ Comprehensive testing

### Version 1.1 (Planned)
- 🎯 Player accounts and profiles
- 🎯 Game history and statistics
- 🎯 Global leaderboards
- 🎯 Custom prompt packs
- 🎯 Social sharing

### Version 2.0 (Future)
- 💡 Team mode
- 💡 Tournament mode
- 💡 AI-generated prompts
- 💡 Replay system
- 💡 Custom avatars and themes

## Support

- **Bug Reports** - [Open an issue](https://github.com/yourusername/drawma/issues)
- **Feature Requests** - [Start a discussion](https://github.com/yourusername/drawma/discussions)
- **Questions** - Check the [docs](/docs) or open an issue

## Acknowledgments

Built with:
- Inspiration from games like Jackbox Party Pack
- Open source tools and libraries from the amazing web development community
- Feedback and testing from friends and family

## Screenshots

*Coming soon! Add screenshots of your deployed application here.*

---

**Made with ❤️ by the Drawma Team**

*Happy Drawing!*
