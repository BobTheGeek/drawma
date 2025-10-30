/**
 * E2E Test: Multiplayer Synchronization
 *
 * Tests the previously implemented multiplayer fixes:
 * 1. Duplicate color assignment fix
 * 2. Player count not updating fix
 * 3. Room creator not being counted as first player fix
 *
 * This test suite verifies all three issues are resolved with comprehensive
 * evidence collection including screenshots and console monitoring.
 */

import { test, expect, Page, BrowserContext } from '@playwright/test'

// Helper to wait for a specific player count to appear
async function waitForPlayerCount(page: Page, expectedCount: number, timeout = 10000) {
  const regex = new RegExp(`${expectedCount}\\s*\\/\\s*30\\s*players?`, 'i')
  await expect(page.getByText(regex)).toBeVisible({ timeout })
}

// Helper to extract player color from the UI
async function getPlayerColor(page: Page, playerName: string): Promise<string | null> {
  // Find the player's color indicator in the player list
  const playerRow = page.locator('[data-testid="player-card"]', { hasText: playerName })
  const colorBadge = playerRow.locator('[data-testid="player-color"]').first()

  if (!await colorBadge.isVisible()) {
    return null
  }

  const bgColor = await colorBadge.evaluate((el) => {
    return window.getComputedStyle(el).backgroundColor
  })

  return bgColor
}

// Helper to create a player (avatar + name)
async function createPlayer(page: Page, playerName: string) {
  await expect(page.getByText(/create your avatar/i)).toBeVisible({ timeout: 15000 })

  // Enter player name
  await page.getByPlaceholder(/enter your name/i).fill(playerName)

  // Draw on canvas to satisfy "must draw something" requirement
  const canvas = page.locator('canvas').first()
  await canvas.waitFor({ state: 'visible' })

  // Simulate drawing by clicking and dragging
  await canvas.click({ position: { x: 50, y: 50 } })
  await canvas.click({ position: { x: 100, y: 100 } })
  await canvas.click({ position: { x: 150, y: 50 } })

  // Click ready button
  const readyButton = page.getByRole('button', { name: /ready to play/i })
  await readyButton.waitFor({ state: 'visible' })
  await readyButton.click()

  // Wait for lobby to load
  await expect(page.getByText(/waiting room/i)).toBeVisible({ timeout: 15000 })
}

test.describe('Multiplayer Synchronization Fixes', () => {
  test.beforeEach(async ({ page }) => {
    // Enable console monitoring for debugging
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        console.error(`[Browser Error]: ${msg.text()}`)
      }
    })
  })

  test('ISSUE #1: Each player receives a unique color (no duplicates)', async ({ page, context }) => {
    console.log('=== Testing Color Uniqueness ===')

    // Player 1: Create game
    await page.goto('/')
    await page.getByRole('button', { name: /create.*game/i }).click()

    // Skip settings, use defaults
    await page.getByRole('button', { name: /create room/i }).click()

    // Create Player 1
    await createPlayer(page, 'Player1')

    // Get room code
    const roomCodeEl = page.locator('[data-testid="room-code"]')
    await roomCodeEl.waitFor({ state: 'visible' })
    const roomCode = await roomCodeEl.textContent()

    console.log(`Room created: ${roomCode}`)

    // Take screenshot of Player 1 in lobby
    await page.screenshot({ path: 'test-results/player1-lobby-solo.png' })

    // Player 2: Join game
    const page2 = await context.newPage()
    page2.on('console', (msg) => {
      if (msg.type() === 'error') {
        console.error(`[Browser Error P2]: ${msg.text()}`)
      }
    })

    await page2.goto('/')
    await page2.getByPlaceholder(/enter room code/i).fill(roomCode || '')
    await page2.getByRole('button', { name: /join.*game/i }).click()

    // Create Player 2
    await createPlayer(page2, 'Player2')

    // Wait for both players to see each other
    await expect(page.getByText('Player2')).toBeVisible({ timeout: 10000 })
    await expect(page2.getByText('Player1')).toBeVisible({ timeout: 10000 })

    // Take screenshots
    await page.screenshot({ path: 'test-results/player1-lobby-two-players.png' })
    await page2.screenshot({ path: 'test-results/player2-lobby-two-players.png' })

    // Extract colors from both perspectives
    const p1ColorFromP1View = await getPlayerColor(page, 'Player1')
    const p2ColorFromP1View = await getPlayerColor(page, 'Player2')
    const p1ColorFromP2View = await getPlayerColor(page2, 'Player1')
    const p2ColorFromP2View = await getPlayerColor(page2, 'Player2')

    console.log(`Player1 color (P1 view): ${p1ColorFromP1View}`)
    console.log(`Player2 color (P1 view): ${p2ColorFromP1View}`)
    console.log(`Player1 color (P2 view): ${p1ColorFromP2View}`)
    console.log(`Player2 color (P2 view): ${p2ColorFromP2View}`)

    // ASSERTION 1: Colors must be different
    expect(p1ColorFromP1View).not.toBe(p2ColorFromP1View)
    expect(p1ColorFromP2View).not.toBe(p2ColorFromP2View)

    // ASSERTION 2: Colors should be consistent across views
    expect(p1ColorFromP1View).toBe(p1ColorFromP2View)
    expect(p2ColorFromP1View).toBe(p2ColorFromP2View)

    console.log('✅ Color uniqueness test PASSED')

    await page2.close()
  })

  test('ISSUE #2: Player count updates accurately in real-time', async ({ page, context }) => {
    console.log('=== Testing Player Count Accuracy ===')

    // Player 1: Create game
    await page.goto('/')
    await page.getByRole('button', { name: /create.*game/i }).click()
    await page.getByRole('button', { name: /create room/i }).click()
    await createPlayer(page, 'Host')

    const roomCode = await page.locator('[data-testid="room-code"]').textContent()
    console.log(`Room created: ${roomCode}`)

    // ASSERTION 1: Initial count should be 1
    await waitForPlayerCount(page, 1)
    console.log('✅ Initial count: 1/30')
    await page.screenshot({ path: 'test-results/count-test-1-player.png' })

    // Player 2: Join
    const page2 = await context.newPage()
    await page2.goto('/')
    await page2.getByPlaceholder(/enter room code/i).fill(roomCode || '')
    await page2.getByRole('button', { name: /join.*game/i }).click()
    await createPlayer(page2, 'Player2')

    // ASSERTION 2: Count should update to 2
    await waitForPlayerCount(page, 2)
    await waitForPlayerCount(page2, 2)
    console.log('✅ Count updated to: 2/30')
    await page.screenshot({ path: 'test-results/count-test-2-players.png' })

    // Player 3: Join
    const page3 = await context.newPage()
    await page3.goto('/')
    await page3.getByPlaceholder(/enter room code/i).fill(roomCode || '')
    await page3.getByRole('button', { name: /join.*game/i }).click()
    await createPlayer(page3, 'Player3')

    // ASSERTION 3: Count should update to 3
    await waitForPlayerCount(page, 3)
    await waitForPlayerCount(page2, 3)
    await waitForPlayerCount(page3, 3)
    console.log('✅ Count updated to: 3/30')
    await page.screenshot({ path: 'test-results/count-test-3-players.png' })

    // Verify all three players see each other
    await expect(page.getByText('Player2')).toBeVisible()
    await expect(page.getByText('Player3')).toBeVisible()
    await expect(page2.getByText('Host')).toBeVisible()
    await expect(page2.getByText('Player3')).toBeVisible()
    await expect(page3.getByText('Host')).toBeVisible()
    await expect(page3.getByText('Player2')).toBeVisible()

    console.log('✅ Player count accuracy test PASSED')

    await page2.close()
    await page3.close()
  })

  test('ISSUE #3: Room creator is immediately counted as first player', async ({ page }) => {
    console.log('=== Testing Room Creator Immediate Count ===')

    // Player 1: Create game
    await page.goto('/')
    await page.getByRole('button', { name: /create.*game/i }).click()
    await page.getByRole('button', { name: /create room/i }).click()
    await createPlayer(page, 'Creator')

    // ASSERTION 1: Immediately after creating avatar, count should be 1/30
    await waitForPlayerCount(page, 1, 5000)
    console.log('✅ Room creator immediately counted')

    // ASSERTION 2: Creator should appear in player list
    await expect(page.getByText('Creator')).toBeVisible()
    console.log('✅ Creator appears in player list')

    // ASSERTION 3: Creator should have host badge
    const hostBadge = page.locator('[data-testid="host-badge"]').or(page.getByText(/host/i))
    await expect(hostBadge.first()).toBeVisible()
    console.log('✅ Creator has host badge')

    await page.screenshot({ path: 'test-results/creator-immediate-count.png' })

    console.log('✅ Room creator immediate count test PASSED')
  })

  test('COMPREHENSIVE: All three fixes working together', async ({ page, context }) => {
    console.log('=== Comprehensive Multiplayer Sync Test ===')

    const players: { page: Page; name: string; color?: string }[] = []

    // Create game
    await page.goto('/')
    await page.getByRole('button', { name: /create.*game/i }).click()
    await page.getByRole('button', { name: /create room/i }).click()
    await createPlayer(page, 'Host')

    players.push({ page, name: 'Host' })

    const roomCode = await page.locator('[data-testid="room-code"]').textContent()
    console.log(`Room created: ${roomCode}`)

    // Verify immediate count (Fix #3)
    await waitForPlayerCount(page, 1)
    console.log('✅ Fix #3 verified: Host counted immediately')

    // Add 3 more players
    for (let i = 1; i <= 3; i++) {
      const newPage = await context.newPage()
      newPage.on('console', (msg) => {
        if (msg.type() === 'error') {
          console.error(`[Browser Error P${i+1}]: ${msg.text()}`)
        }
      })

      await newPage.goto('/')
      await newPage.getByPlaceholder(/enter room code/i).fill(roomCode || '')
      await newPage.getByRole('button', { name: /join.*game/i }).click()
      await createPlayer(newPage, `Player${i}`)

      players.push({ page: newPage, name: `Player${i}` })

      // Verify count updates (Fix #2)
      const expectedCount = i + 1
      await waitForPlayerCount(page, expectedCount)
      await waitForPlayerCount(newPage, expectedCount)
      console.log(`✅ Fix #2 verified: Count updated to ${expectedCount}/30`)

      // Small delay to allow Firebase sync
      await page.waitForTimeout(1000)
    }

    // Take final screenshots from all perspectives
    for (let i = 0; i < players.length; i++) {
      await players[i].page.screenshot({
        path: `test-results/comprehensive-${players[i].name}.png`
      })
    }

    // Extract all colors
    const colors = new Set<string>()
    for (const player of players) {
      const color = await getPlayerColor(page, player.name)
      if (color) {
        colors.add(color)
        player.color = color
        console.log(`${player.name}: ${color}`)
      }
    }

    // Verify color uniqueness (Fix #1)
    expect(colors.size).toBe(players.length)
    console.log(`✅ Fix #1 verified: All ${players.length} players have unique colors`)

    // Verify all players see each other
    for (const viewer of players) {
      for (const target of players) {
        if (viewer.name !== target.name) {
          await expect(viewer.page.getByText(target.name)).toBeVisible()
        }
      }
    }
    console.log('✅ All players visible to each other')

    // Final verification: Count is 4/30 everywhere
    for (const player of players) {
      await waitForPlayerCount(player.page, 4)
    }
    console.log('✅ All players see correct count: 4/30')

    console.log('=== COMPREHENSIVE TEST PASSED ===')

    // Cleanup
    for (let i = 1; i < players.length; i++) {
      await players[i].page.close()
    }
  })

  test('EDGE CASE: Rapid simultaneous joining', async ({ page, context }) => {
    console.log('=== Testing Rapid Simultaneous Joins ===')

    // Create game
    await page.goto('/')
    await page.getByRole('button', { name: /create.*game/i }).click()
    await page.getByRole('button', { name: /create room/i }).click()
    await createPlayer(page, 'Host')

    const roomCode = await page.locator('[data-testid="room-code"]').textContent()

    // Create 3 players simultaneously
    const joinPromises = []
    const pages: Page[] = []

    for (let i = 1; i <= 3; i++) {
      const newPage = await context.newPage()
      pages.push(newPage)

      const joinPromise = (async () => {
        await newPage.goto('/')
        await newPage.getByPlaceholder(/enter room code/i).fill(roomCode || '')
        await newPage.getByRole('button', { name: /join.*game/i }).click()
        await createPlayer(newPage, `RapidPlayer${i}`)
      })()

      joinPromises.push(joinPromise)
    }

    // Wait for all joins to complete
    await Promise.all(joinPromises)

    // Verify final count is 4
    await waitForPlayerCount(page, 4, 15000)
    console.log('✅ Final count correct after rapid joins: 4/30')

    // Verify all players have unique colors
    const colors = new Set<string>()
    const playerNames = ['Host', 'RapidPlayer1', 'RapidPlayer2', 'RapidPlayer3']

    for (const name of playerNames) {
      const color = await getPlayerColor(page, name)
      if (color) {
        colors.add(color)
      }
    }

    expect(colors.size).toBe(4)
    console.log('✅ All colors unique after rapid joins')

    await page.screenshot({ path: 'test-results/rapid-join-final.png' })

    // Cleanup
    for (const p of pages) {
      await p.close()
    }

    console.log('✅ Rapid simultaneous join test PASSED')
  })
})
