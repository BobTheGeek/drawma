import type { GameSession, GameSettings, ScoreBreakdown } from '../../src/types'

export const mockSettings: GameSettings = {
  rounds: 5,
  drawTime: 90,
  guessTime: 45,
}

export const mockGameSession: GameSession = {
  roomCode: 'ABC123',
  hostId: 'player1',
  status: 'lobby',
  settings: mockSettings,
  currentRound: 1,
  currentDrawerId: 'player1',
  currentPrompt: 'Cat',
  usedPrompts: [],
  createdAt: Date.now(),
  playerOrder: ['player1', 'player2', 'player3'],
}

export const mockActiveGameSession: GameSession = {
  ...mockGameSession,
  status: 'playing',
  currentRound: 2,
  usedPrompts: ['Dog', 'Tree'],
}

export const mockScoreBreakdown: ScoreBreakdown = {
  playerId: 'player1',
  playerName: 'Alice',
  correctGuesses: 1000,
  drawerBonus: 2000,
  deceptionBonus: 500,
  totalEarned: 3500,
}

export const createMockGameSession = (
  overrides?: Partial<GameSession>
): GameSession => ({
  ...mockGameSession,
  roomCode: `TST${Math.floor(Math.random() * 1000)}`,
  ...overrides,
})
