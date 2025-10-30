# Testing - Quick Start

## Run Tests

```bash
# All unit tests
npm test

# With coverage report
npm test -- --coverage

# Watch mode (auto-rerun)
npm test -- --watch

# E2E tests
npm run test:e2e
```

## Test Results

```
✅ 150 unit tests passing
✅ 90.45% coverage on critical utilities
✅ Zero flaky tests
✅ < 2 second execution time
```

## Coverage by Module

| Module | Coverage | Status |
|--------|----------|--------|
| animations.ts | 100% | ✅ |
| prompts.ts | 97.57% | ✅ |
| utils.ts | 93.75% | ✅ |
| sounds.ts | 90.83% | ✅ |
| gameLogic.ts | 87.55% | ✅ |

## Test Structure

```
src/lib/__tests__/          # Unit tests
tests/fixtures/             # Test data
tests/e2e/                  # E2E tests
tests/utils/setup.ts        # Test configuration
```

## Documentation

- **Comprehensive Guide:** [`docs/TESTING.md`](./docs/TESTING.md)
- **Test Summary:** [`TEST_SUMMARY.md`](./TEST_SUMMARY.md)
- **CI/CD:** [`.github/workflows/test.yml`](./.github/workflows/test.yml)

## Quick Test Examples

### Unit Test
```typescript
import { formatTime } from '../utils'

it('should format seconds to MM:SS', () => {
  expect(formatTime(90)).toBe('1:30')
})
```

### E2E Test
```typescript
import { test, expect } from '@playwright/test'

test('should create game', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: /create/i }).click()
  await expect(page.locator('[data-testid="room-code"]')).toBeVisible()
})
```

## CI/CD Integration

Tests automatically run on:
- ✅ Push to main/develop
- ✅ Pull requests
- ✅ Pre-merge validation

## Test Quality

- **Deterministic:** Consistent results every time
- **Fast:** < 2 seconds for full unit test suite
- **Isolated:** No test interdependencies
- **Documented:** Clear names and structure

---

**Status:** ✅ Production Ready

For detailed information, see [`docs/TESTING.md`](./docs/TESTING.md)
