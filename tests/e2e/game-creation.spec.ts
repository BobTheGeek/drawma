/**
 * E2E Test: Game Creation and Joining
 * Tests the basic flow of creating and joining a game
 */

import { test, expect } from '@playwright/test'

test.describe('Game Creation and Joining', () => {
  test('should create a game and display room code', async ({ page }) => {
    await page.goto('/')

    // Click create game button
    await page.getByRole('button', { name: /create game/i }).click()

    // Should show settings page
    await expect(page.getByText(/game settings/i)).toBeVisible()

    // Configure settings
    await page.getByRole('button', { name: /5 rounds/i }).click()
    await page.getByRole('button', { name: /90 seconds/i }).click()
    await page.getByRole('button', { name: /45 seconds/i }).click()

    // Start creating game
    await page.getByRole('button', { name: /create room/i }).click()

    // Should show avatar creation
    await expect(page.getByText(/create your avatar/i)).toBeVisible()

    // Enter player name
    await page.getByPlaceholder(/enter your name/i).fill('Host Player')

    // Draw on canvas (simulate drawing)
    const canvas = page.locator('canvas').first()
    await canvas.click({ position: { x: 50, y: 50 } })

    // Click ready
    await page.getByRole('button', { name: /ready/i }).click()

    // Should be in lobby
    await expect(page.getByText(/lobby/i)).toBeVisible()

    // Should display room code
    const roomCodeElement = page.locator('[data-testid="room-code"]')
    await expect(roomCodeElement).toBeVisible()

    // Room code should be 6 characters
    const roomCode = await roomCodeElement.textContent()
    expect(roomCode).toHaveLength(6)
    expect(roomCode).toMatch(/^[A-Z0-9]+$/)
  })

  test('should join an existing game with valid room code', async ({ page, context }) => {
    // First, create a game in first tab
    await page.goto('/')
    await page.getByRole('button', { name: /create game/i }).click()
    await page.getByRole('button', { name: /create room/i }).click()
    await page.getByPlaceholder(/enter your name/i ).fill('Host')
    await page.getByRole('button', { name: /ready/i }).click()

    // Get room code
    const roomCode = await page.locator('[data-testid="room-code"]').textContent()

    // Open second tab and join
    const page2 = await context.newPage()
    await page2.goto('/')

    // Enter room code
    await page2.getByPlaceholder(/enter room code/i).fill(roomCode!)
    await page2.getByRole('button', { name: /join game/i }).click()

    // Should show avatar creation
    await expect(page2.getByText(/create your avatar/i)).toBeVisible()

    // Create avatar
    await page2.getByPlaceholder(/enter your name/i).fill('Player 2')
    await page2.getByRole('button', { name: /ready/i }).click()

    // Should be in lobby
    await expect(page2.getByText(/lobby/i)).toBeVisible()

    // Both pages should show both players
    await expect(page.getByText('Player 2')).toBeVisible({ timeout: 10000 })
    await expect(page2.getByText('Host')).toBeVisible()
  })

  test('should show error for invalid room code', async ({ page }) => {
    await page.goto('/')

    // Enter invalid room code
    await page.getByPlaceholder(/enter room code/i).fill('INVALID')
    await page.getByRole('button', { name: /join game/i }).click()

    // Should show error message
    await expect(page.getByText(/room not found/i)).toBeVisible()
  })

  test('should display player count in lobby', async ({ page, context }) => {
    // Create game
    await page.goto('/')
    await page.getByRole('button', { name: /create game/i }).click()
    await page.getByRole('button', { name: /create room/i }).click()
    await page.getByPlaceholder(/enter your name/i).fill('Host')
    await page.getByRole('button', { name: /ready/i }).click()

    const roomCode = await page.locator('[data-testid="room-code"]').textContent()

    // Initial count should be 1
    await expect(page.getByText(/1.*player/i)).toBeVisible()

    // Add second player
    const page2 = await context.newPage()
    await page2.goto('/')
    await page2.getByPlaceholder(/enter room code/i).fill(roomCode!)
    await page2.getByRole('button', { name: /join game/i }).click()
    await page2.getByPlaceholder(/enter your name/i).fill('Player 2')
    await page2.getByRole('button', { name: /ready/i }).click()

    // Count should update to 2
    await expect(page.getByText(/2.*players/i)).toBeVisible({ timeout: 10000 })

    // Add third player
    const page3 = await context.newPage()
    await page3.goto('/')
    await page3.getByPlaceholder(/enter room code/i).fill(roomCode!)
    await page3.getByRole('button', { name: /join game/i }).click()
    await page3.getByPlaceholder(/enter your name/i).fill('Player 3')
    await page3.getByRole('button', { name: /ready/i }).click()

    // Count should update to 3
    await expect(page.getByText(/3.*players/i)).toBeVisible({ timeout: 10000 })
  })

  test('should show host indicator for game creator', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: /create game/i }).click()
    await page.getByRole('button', { name: /create room/i }).click()
    await page.getByPlaceholder(/enter your name/i).fill('Host Player')
    await page.getByRole('button', { name: /ready/i }).click()

    // Should show host badge or indicator
    await expect(page.getByText(/host/i)).toBeVisible()

    // Should show start game button (only hosts can start)
    await expect(page.getByRole('button', { name: /start game/i })).toBeVisible()
  })

  test('should prevent starting game with less than 2 players', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: /create game/i }).click()
    await page.getByRole('button', { name: /create room/i }).click()
    await page.getByPlaceholder(/enter your name/i).fill('Host')
    await page.getByRole('button', { name: /ready/i }).click()

    // Start button should be disabled or show warning
    const startButton = page.getByRole('button', { name: /start game/i })

    // Either the button is disabled or clicking shows an error
    const isDisabled = await startButton.isDisabled()
    if (!isDisabled) {
      await startButton.click()
      await expect(page.getByText(/need.*2.*players/i)).toBeVisible()
    } else {
      expect(isDisabled).toBe(true)
    }
  })

  test('should allow game to start with 2 or more players', async ({ page, context }) => {
    // Create game with 2 players
    await page.goto('/')
    await page.getByRole('button', { name: /create game/i }).click()
    await page.getByRole('button', { name: /create room/i }).click()
    await page.getByPlaceholder(/enter your name/i).fill('Host')
    await page.getByRole('button', { name: /ready/i }).click()

    const roomCode = await page.locator('[data-testid="room-code"]').textContent()

    const page2 = await context.newPage()
    await page2.goto('/')
    await page2.getByPlaceholder(/enter room code/i).fill(roomCode!)
    await page2.getByRole('button', { name: /join game/i }).click()
    await page2.getByPlaceholder(/enter your name/i).fill('Player 2')
    await page2.getByRole('button', { name: /ready/i }).click()

    // Wait for second player to appear
    await expect(page.getByText('Player 2')).toBeVisible({ timeout: 10000 })

    // Start button should be enabled
    const startButton = page.getByRole('button', { name: /start game/i })
    await expect(startButton).toBeEnabled()

    // Click start
    await startButton.click()

    // Should transition to drawing phase
    await expect(page.getByText(/drawing/i)).toBeVisible({ timeout: 15000 })
  })
})
