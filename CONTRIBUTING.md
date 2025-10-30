# Contributing to Drawma

First off, thank you for considering contributing to Drawma! It's people like you that make Drawma a great game.

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [How Can I Contribute?](#how-can-i-contribute)
- [Development Setup](#development-setup)
- [Coding Standards](#coding-standards)
- [Pull Request Process](#pull-request-process)
- [Adding Prompts](#adding-prompts)
- [Reporting Bugs](#reporting-bugs)
- [Suggesting Features](#suggesting-features)
- [Community](#community)

## Code of Conduct

### Our Pledge

We are committed to providing a welcoming and inspiring community for all.

### Our Standards

**Examples of behavior that contributes to a positive environment:**
- Using welcoming and inclusive language
- Being respectful of differing viewpoints and experiences
- Gracefully accepting constructive criticism
- Focusing on what is best for the community
- Showing empathy towards other community members

**Examples of unacceptable behavior:**
- Trolling, insulting/derogatory comments, and personal or political attacks
- Public or private harassment
- Publishing others' private information without permission
- Other conduct which could reasonably be considered inappropriate

### Enforcement

Instances of abusive, harassing, or otherwise unacceptable behavior may be reported by opening an issue or contacting the project maintainers. All complaints will be reviewed and investigated promptly and fairly.

## How Can I Contribute?

### Types of Contributions

We love contributions of all kinds:

1. **Bug Reports** - Help us identify and fix issues
2. **Feature Suggestions** - Share ideas for new features
3. **Code Contributions** - Fix bugs or implement features
4. **Documentation** - Improve guides, fix typos, add examples
5. **Design** - UI/UX improvements, animations, styling
6. **Testing** - Write tests, test on devices, report edge cases
7. **Prompts** - Add new drawing prompts to the database
8. **Translations** - Help make Drawma multilingual (future)

## Development Setup

### Prerequisites

- Node.js 18+ and npm
- Git
- Firebase account (free tier)
- Code editor (VS Code recommended)

### Setup Steps

1. **Fork the repository** on GitHub
2. **Clone your fork:**
   ```bash
   git clone https://github.com/YOUR_USERNAME/drawma.git
   cd drawma
   ```

3. **Add upstream remote:**
   ```bash
   git remote add upstream https://github.com/ORIGINAL_OWNER/drawma.git
   ```

4. **Install dependencies:**
   ```bash
   npm install
   ```

5. **Set up Firebase:**
   - Follow [FIREBASE_SETUP.md](/FIREBASE_SETUP.md)
   - Create `.env` with your credentials
   - Deploy security rules
   - Seed database

6. **Create a branch:**
   ```bash
   git checkout -b feature/my-awesome-feature
   ```

7. **Start development server:**
   ```bash
   npm run dev
   ```

8. **Make your changes** and test thoroughly

9. **Run tests:**
   ```bash
   npm test
   npm run test:e2e
   ```

10. **Commit your changes:**
    ```bash
    git add .
    git commit -m "Add my awesome feature"
    ```

11. **Push to your fork:**
    ```bash
    git push origin feature/my-awesome-feature
    ```

12. **Open a Pull Request** on GitHub

See [DEVELOPMENT.md](/docs/DEVELOPMENT.md) for detailed setup instructions.

## Coding Standards

### TypeScript

- **Use TypeScript** for all new code
- **Enable strict mode** - no `any` types
- **Define interfaces** for all data structures
- **Export types** for reusable interfaces

```typescript
// Good
interface PlayerData {
  id: string
  name: string
  score: number
}

function updatePlayer(player: PlayerData): void {
  // Implementation
}

// Bad
function updatePlayer(player: any) {
  // Implementation
}
```

### React Components

- **Use functional components** with hooks
- **Props interface** for all components
- **Descriptive names** using PascalCase

```typescript
// Good
interface PlayerCardProps {
  player: Player
  onSelect: (id: string) => void
}

export function PlayerCard({ player, onSelect }: PlayerCardProps) {
  return (
    <div onClick={() => onSelect(player.id)}>
      {player.name}
    </div>
  )
}
```

### File Organization

- **One component per file**
- **File name matches component name**: `PlayerCard.tsx`
- **Group related files** in feature folders
- **Export from index files** for clean imports

```
src/features/gameplay/
├── DrawingPhase.tsx
├── SubmittingPhase.tsx
├── GuessingPhase.tsx
└── index.ts  (exports all)
```

### Styling

- **Use Tailwind CSS** utility classes
- **shadcn/ui components** for UI elements
- **Consistent spacing**: Use `p-4`, `p-6`, `p-8` (not arbitrary values)
- **Responsive**: Mobile-first, use breakpoints (`md:`, `lg:`)

```typescript
// Good
<div className="p-6 bg-white rounded-lg shadow-md md:p-8">

// Avoid
<div className="p-[23px] bg-[#ffffff]" style={{ borderRadius: '7px' }}>
```

### State Management

- **Zustand stores** for global state
- **Local state** for component-only data
- **Selector functions** to prevent unnecessary re-renders

```typescript
// Good - only re-renders when roomCode changes
const roomCode = useGameStore((state) => state.roomCode)

// Bad - re-renders on any state change
const { roomCode } = useGameStore()
```

### Naming Conventions

| Type | Convention | Example |
|------|------------|---------|
| Components | PascalCase | `PlayerCard` |
| Functions | camelCase | `calculateScore` |
| Variables | camelCase | `playerList` |
| Constants | UPPER_SNAKE_CASE | `MAX_PLAYERS` |
| Types/Interfaces | PascalCase | `Player`, `GameSession` |
| Files | PascalCase (components) | `PlayerCard.tsx` |
| Files | camelCase (utilities) | `gameLogic.ts` |

### Code Comments

- **JSDoc for public APIs:**
  ```typescript
  /**
   * Calculate scores for a game round
   * @param fakeAnswers - Map of player IDs to fake answers
   * @param guesses - Map of player IDs to their guesses
   * @param realPrompt - The actual drawing prompt
   * @returns Score breakdown by player ID
   */
  export function calculateScores(
    fakeAnswers: Record<string, string>,
    guesses: Record<string, string>,
    realPrompt: string
  ): Record<string, number>
  ```

- **Inline comments for complex logic:**
  ```typescript
  // Calculate points for fooling other players (500 per person fooled)
  const foolingPoints = Object.values(guesses)
    .filter(guess => guess === fakeAnswer)
    .length * 500
  ```

- **Avoid obvious comments:**
  ```typescript
  // Bad
  const x = 5 // Set x to 5

  // Good
  const MAX_RETRIES = 5 // Retry failed requests up to 5 times
  ```

### ESLint Rules

We follow ESLint recommendations. Before committing:

```bash
npm run lint
```

Fix auto-fixable issues:
```bash
npx eslint . --fix
```

### Testing

All new features should include tests.

**Unit tests** for utilities and logic:
```typescript
// src/lib/__tests__/gameLogic.test.ts
import { describe, it, expect } from 'vitest'
import { calculateScores } from '../gameLogic'

describe('calculateScores', () => {
  it('awards points for correct guesses', () => {
    const result = calculateScores(
      { player1: 'fake answer' },
      { player2: 'real answer' },
      'real answer',
      'drawer'
    )

    expect(result.player2).toBe(1000)
  })
})
```

**Component tests** for UI:
```typescript
import { render, screen } from '@testing-library/react'
import { PlayerCard } from './PlayerCard'

it('renders player name', () => {
  const player = { id: '1', name: 'Alice', score: 0 }
  render(<PlayerCard player={player} />)

  expect(screen.getByText('Alice')).toBeInTheDocument()
})
```

See [TESTING.md](/docs/TESTING.md) for comprehensive testing guide.

## Pull Request Process

### Before Submitting

- [ ] Code follows style guidelines
- [ ] All tests pass (`npm test`)
- [ ] New tests added for new features
- [ ] Documentation updated (if applicable)
- [ ] No console errors or warnings
- [ ] Tested on multiple browsers (if UI change)
- [ ] Commit messages are clear and descriptive

### PR Title Format

Use descriptive titles:

```
feat: Add timer warning sound effect
fix: Prevent duplicate player names
docs: Update API documentation for playerStore
refactor: Simplify score calculation logic
test: Add tests for drawing canvas
```

**Prefixes:**
- `feat:` - New feature
- `fix:` - Bug fix
- `docs:` - Documentation only
- `style:` - Formatting, missing semicolons, etc.
- `refactor:` - Code restructuring
- `test:` - Adding tests
- `chore:` - Maintenance (dependencies, config)

### PR Description Template

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## How Has This Been Tested?
- Tested on Chrome, Firefox, Safari
- Unit tests added
- Tested with 10 concurrent players

## Screenshots (if applicable)
[Add screenshots here]

## Checklist
- [ ] My code follows the style guidelines
- [ ] I have commented my code where necessary
- [ ] I have updated the documentation
- [ ] My changes generate no new warnings
- [ ] I have added tests that prove my fix/feature works
- [ ] New and existing tests pass locally
```

### Review Process

1. **Automated checks** run (GitHub Actions)
   - Linting
   - Unit tests
   - Build test

2. **Maintainer review**
   - Code quality
   - Test coverage
   - Performance impact

3. **Feedback** - Address any requested changes

4. **Approval** - Once approved, PR will be merged

5. **Squash and merge** - Commits will be squashed for clean history

## Adding Prompts

We love new drawing prompts! Here's how to add them:

### Prompt Guidelines

See [PROMPT_GUIDELINES.md](/docs/PROMPT_GUIDELINES.md) for comprehensive guide.

**Quick version:**

- **Be creative** - Funny, weird, unexpected prompts are best
- **Be appropriate** - Family-friendly content only
- **Be drawable** - Must be possible to draw (even if difficult)
- **Be clear** - Unambiguous prompt text
- **Categorize correctly** - Easy, medium, or hard

### Adding Prompts to Database

1. **Edit prompt data:**
   ```bash
   # Edit src/data/prompts.json
   ```

2. **Add your prompts:**
   ```json
   {
     "easy": [
       { "text": "A happy cloud", "category": "easy" },
       { "text": "A smiling sun", "category": "easy" }
     ],
     "medium": [
       { "text": "A confused robot", "category": "medium" }
     ],
     "hard": [
       { "text": "A dragon teaching math", "category": "hard" }
     ]
   }
   ```

3. **Validate prompts:**
   ```bash
   npm run validate-prompts
   ```

4. **Seed to Firebase:**
   ```bash
   npm run seed
   ```

5. **Test in game:**
   - Play a few rounds
   - Verify new prompts appear
   - Check they're drawable

6. **Submit PR** with new prompts

## Reporting Bugs

### Before Reporting

- **Search existing issues** - Your bug might already be reported
- **Test on latest version** - Pull latest code and test
- **Reproduce the bug** - Can you make it happen consistently?

### Bug Report Template

```markdown
## Bug Description
Clear and concise description of the bug.

## Steps to Reproduce
1. Go to '...'
2. Click on '....'
3. Scroll down to '....'
4. See error

## Expected Behavior
What you expected to happen.

## Actual Behavior
What actually happened.

## Screenshots
If applicable, add screenshots.

## Environment
- Browser: [e.g., Chrome 120]
- OS: [e.g., macOS 14]
- Device: [e.g., iPhone 14, Desktop]
- Screen size: [e.g., 375px width]

## Additional Context
Any other information about the problem.

## Possible Fix (Optional)
If you have ideas about what might be causing this.
```

## Suggesting Features

We welcome feature suggestions!

### Feature Request Template

```markdown
## Feature Description
Clear and concise description of the feature.

## Problem It Solves
What problem does this feature address?

## Proposed Solution
How would you like this to work?

## Alternatives Considered
Other solutions you've thought about.

## Additional Context
Mockups, examples, or related features in other apps.

## Priority
- [ ] Critical - game is unusable without this
- [ ] High - significantly improves experience
- [ ] Medium - nice to have
- [ ] Low - minor enhancement
```

## Community

### Communication Channels

- **GitHub Issues** - Bug reports and feature requests
- **GitHub Discussions** - General questions, ideas, show & tell
- **Pull Requests** - Code contributions

### Getting Help

- **Documentation** - Check [/docs](/docs) first
- **FAQ** - See [HOW_TO_PLAY.md](/docs/HOW_TO_PLAY.md)
- **Issues** - Search existing issues or open a new one
- **Discussions** - Ask questions in GitHub Discussions

### Recognition

Contributors will be:
- Listed in [CHANGELOG.md](/CHANGELOG.md)
- Credited in release notes
- Thanked in the README (if significant contribution)

## Development Tips

### Staying Up to Date

```bash
# Sync your fork with upstream
git fetch upstream
git checkout main
git merge upstream/main
git push origin main
```

### Working on Issues

1. **Find an issue** to work on or create one
2. **Comment** that you're working on it
3. **Reference the issue** in your PR (e.g., "Closes #123")

### Questions?

Don't hesitate to ask! Open a discussion or comment on an issue.

---

**Thank you for contributing to Drawma!** Together we're building something awesome.
