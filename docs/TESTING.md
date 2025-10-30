# Testing Guide for Drawma

This document provides comprehensive information about the test suite for the Drawma multiplayer drawing game.

## Table of Contents

- [Overview](#overview)
- [Test Structure](#test-structure)
- [Running Tests](#running-tests)
- [Writing Tests](#writing-tests)
- [Test Coverage](#test-coverage)
- [CI/CD Integration](#cicd-integration)
- [Debugging Tests](#debugging-tests)

## Overview

Drawma uses a comprehensive testing strategy with three layers:

1. **Unit Tests** - Test individual functions and utilities
2. **Integration Tests** - Test Zustand stores and complex interactions
3. **End-to-End Tests** - Test complete user flows with Playwright

### Technology Stack

- **Vitest** - Fast unit testing framework with TypeScript support
- **Playwright** - Reliable E2E testing across browsers
- **React Testing Library** - Component testing utilities
- **jsdom** - DOM implementation for unit tests

## Test Structure

```
drawma/
├── src/
│   ├── lib/
│   │   └── __tests__/          # Unit tests for utilities
│   │       ├── animations.test.ts
│   │       ├── gameLogic.test.ts
│   │       ├── prompts.test.ts
│   │       ├── sounds.test.ts
│   │       └── utils.test.ts
│   └── stores/
│       └── __tests__/          # Store integration tests
│           ├── gameStore.test.ts
│           ├── playerStore.test.ts
│           ├── drawingStore.test.ts
│           └── submissionStore.test.ts
├── tests/
│   ├── fixtures/               # Reusable test data
│   │   ├── mockPlayers.ts
│   │   ├── mockPrompts.ts
│   │   └── mockGameSession.ts
│   ├── utils/                  # Test utilities
│   │   └── setup.ts            # Global test setup
│   └── e2e/                    # End-to-end tests
│       ├── game-creation.spec.ts
│       ├── full-round.spec.ts
│       ├── spectator.spec.ts
│       └── reconnection.spec.ts
├── vitest.config.ts            # Vitest configuration
└── playwright.config.ts        # Playwright configuration
```

## Running Tests

### All Tests

```bash
npm test
```

### Unit Tests Only

```bash
npm test -- src/lib
```

### Watch Mode

```bash
npm test -- --watch
```

### With Coverage

```bash
npm test -- --coverage
```

### E2E Tests

```bash
# Run all E2E tests
npm run test:e2e

# Run specific browser
npm run test:e2e -- --project=chromium

# Run in UI mode (interactive)
npx playwright test --ui

# Run in debug mode
npx playwright test --debug
```

### Specific Test File

```bash
# Unit test
npm test -- src/lib/__tests__/utils.test.ts

# E2E test
npx playwright test tests/e2e/game-creation.spec.ts
```

## Writing Tests

### Unit Test Example

```typescript
import { describe, it, expect } from 'vitest'
import { formatTime } from '../utils'

describe('formatTime', () => {
  it('should format seconds to MM:SS format', () => {
    expect(formatTime(90)).toBe('1:30')
    expect(formatTime(60)).toBe('1:00')
    expect(formatTime(45)).toBe('0:45')
  })

  it('should pad single-digit seconds with zero', () => {
    expect(formatTime(5)).toBe('0:05')
    expect(formatTime(61)).toBe('1:01')
  })
})
```

### Integration Test Example (Store)

```typescript
import { describe, it, expect, beforeEach } from 'vitest'
import { useGameStore } from '../gameStore'

describe('GameStore', () => {
  beforeEach(() => {
    // Reset store before each test
    useGameStore.setState(initialState)
  })

  it('should create game with valid room code', async () => {
    const { createGame } = useGameStore.getState()

    const roomCode = await createGame('host-id', {
      rounds: 5,
      drawTime: 90,
      guessTime: 45,
    })

    expect(roomCode).toHaveLength(6)
    expect(useGameStore.getState().roomCode).toBe(roomCode)
  })
})
```

### E2E Test Example

```typescript
import { test, expect } from '@playwright/test'

test('should create and join game', async ({ page, context }) => {
  // Host creates game
  await page.goto('/')
  await page.getByRole('button', { name: /create game/i }).click()

  // Get room code
  const roomCode = await page.locator('[data-testid="room-code"]').textContent()

  // Second player joins
  const page2 = await context.newPage()
  await page2.goto('/')
  await page2.getByPlaceholder(/enter room code/i).fill(roomCode)
  await page2.getByRole('button', { name: /join game/i }).click()

  // Verify both in lobby
  await expect(page.getByText('Player 2')).toBeVisible()
  await expect(page2.getByText('Host')).toBeVisible()
})
```

## Best Practices

### Unit Tests

1. **Test one thing at a time** - Each test should verify a single behavior
2. **Use descriptive names** - Test names should explain what is being tested
3. **Arrange-Act-Assert** - Structure tests with clear setup, execution, and verification
4. **Avoid implementation details** - Test behavior, not implementation
5. **Use test fixtures** - Reuse mock data from `/tests/fixtures`

```typescript
// Good
it('should return uppercase 6-character room code', () => {
  const code = generateRoomCode()
  expect(code).toHaveLength(6)
  expect(code).toMatch(/^[A-Z0-9]+$/)
})

// Bad
it('should work', () => {
  expect(generateRoomCode()).toBeTruthy()
})
```

### Integration Tests

1. **Reset state** - Always reset store state in `beforeEach`
2. **Test user flows** - Test realistic sequences of actions
3. **Mock external dependencies** - Mock Firebase, network calls
4. **Test error cases** - Verify error handling and edge cases

### E2E Tests

1. **Use accessible selectors** - Prefer role-based selectors over CSS
2. **Wait for elements** - Use Playwright's auto-waiting features
3. **Test critical paths** - Focus on essential user journeys
4. **Keep tests independent** - Each test should work in isolation
5. **Use page objects** - Extract common interactions into reusable functions

```typescript
// Good - Accessible selector
await page.getByRole('button', { name: /create game/i }).click()

// Bad - Brittle CSS selector
await page.click('.btn-primary.create-game')
```

## Test Coverage

### Coverage Goals

- **Overall**: 70% minimum
- **Utils**: 80%+ (critical utility functions)
- **Game Logic**: 85%+ (scoring, phase transitions)
- **Stores**: 70%+ (state management)
- **Components**: 60%+ (UI components)

### Viewing Coverage

```bash
# Generate coverage report
npm test -- --coverage

# Open HTML report
open coverage/index.html
```

### Coverage Reports

Coverage reports are generated in three formats:

1. **Terminal** - Summary in console
2. **HTML** - Detailed interactive report in `coverage/`
3. **JSON** - Machine-readable report for CI

## CI/CD Integration

Tests run automatically on:

- **Push to main/develop** - Full test suite
- **Pull requests** - Full test suite with coverage
- **Daily** - Scheduled comprehensive tests

### GitHub Actions Workflow

See `.github/workflows/test.yml` for the complete CI configuration.

Tests run in this order:

1. **Lint** - Code style checks
2. **Unit Tests** - Fast feedback
3. **E2E Tests** - Full integration testing

### Coverage Badges

Add coverage badges to README:

```markdown
![Coverage](https://codecov.io/gh/username/drawma/branch/main/graph/badge.svg)
```

## Debugging Tests

### Unit Tests

```bash
# Run specific test with output
npm test -- --reporter=verbose src/lib/__tests__/utils.test.ts

# Debug in VS Code
# Add breakpoint and run "Debug Test" from the testing panel
```

### E2E Tests

```bash
# Run with headed browser (see what's happening)
npx playwright test --headed

# Debug mode (step through test)
npx playwright test --debug

# UI mode (interactive debugging)
npx playwright test --ui

# Record a test
npx playwright codegen http://localhost:5173
```

### Common Issues

#### Test Timeout

```typescript
// Increase timeout for slow operations
test('slow operation', async ({ page }) => {
  test.setTimeout(60000) // 60 seconds
  // ... test code
})
```

#### Flaky Tests

```typescript
// Use Playwright's auto-waiting
await expect(page.getByText('Success')).toBeVisible()

// Avoid hard waits
// Bad: await page.waitForTimeout(1000)
// Good: await page.waitForSelector('[data-testid="loaded"]')
```

#### State Pollution

```typescript
// Always reset state in beforeEach
beforeEach(() => {
  useGameStore.setState(initialState)
  localStorage.clear()
  vi.clearAllMocks()
})
```

## Performance Tips

### Fast Unit Tests

- Mock external dependencies (Firebase, Audio API)
- Use `vi.mock()` for module mocking
- Avoid actual network calls
- Keep tests focused and small

### Fast E2E Tests

- Run tests in parallel (default in Playwright)
- Reuse browser context when possible
- Use fixtures for common setup
- Skip unnecessary waits

## Continuous Improvement

### Adding New Tests

1. Identify untested functionality
2. Write failing test first (TDD)
3. Implement feature
4. Verify test passes
5. Refactor if needed

### Maintaining Tests

- Update tests when requirements change
- Remove obsolete tests
- Refactor duplicate test code
- Keep fixtures up to date

### Code Review Checklist

- [ ] New features have tests
- [ ] Tests are descriptive and focused
- [ ] No flaky tests
- [ ] Coverage meets thresholds
- [ ] Tests run in CI

## Resources

- [Vitest Documentation](https://vitest.dev/)
- [Playwright Documentation](https://playwright.dev/)
- [Testing Library](https://testing-library.com/docs/react-testing-library/intro/)
- [Testing Best Practices](https://kentcdodds.com/blog/common-mistakes-with-react-testing-library)

## Getting Help

- Check existing test examples in the codebase
- Review this documentation
- Ask in team chat
- Create issue if you find bugs in tests

---

## Quick Reference

```bash
# Run all tests
npm test

# Run with coverage
npm test -- --coverage

# Run E2E tests
npm run test:e2e

# Debug E2E tests
npx playwright test --debug

# Update snapshots
npm test -- -u

# Run specific test
npm test -- utils.test.ts
```

**Happy Testing!** 🧪
