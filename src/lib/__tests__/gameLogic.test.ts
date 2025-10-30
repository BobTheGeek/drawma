/**
 * Game Logic Unit Tests
 * Tests for core game logic functions, especially scoring
 */

import { describe, it, expect } from 'vitest'
import {
  calculateRoundScores,
  generateTurnOrder,
  getNextPhase,
  getPhaseTimer,
  validateGameSettings,
  canStartGame,
  getNextDrawer,
  sortPlayersByScore,
  getWinners,
  isValidRoomCode,
  generateRoomCode,
  canSubmitFakeAnswer,
  canSubmitGuess,
  getSubmissionProgress,
} from '../gameLogic'
import type { Player, GameSettings } from '../../types'

describe('calculateRoundScores', () => {
  it('should award 1000 points for correct guess', () => {
    const drawerId = 'player1'
    const realAnswerId = 'answer_real'

    const answers = new Map([
      ['answer_real', null], // Real answer
      ['answer_fake1', 'player2'],
    ])

    const guesses = new Map([
      ['player3', 'answer_real'], // Correct guess
    ])

    const scores = calculateRoundScores(drawerId, realAnswerId, answers, guesses)

    expect(scores.get('player3')?.correctGuesses).toBe(1000)
    expect(scores.get('player3')?.totalEarned).toBe(1000)
  })

  it('should award drawer 1000 points per correct guess', () => {
    const drawerId = 'player1'
    const realAnswerId = 'answer_real'

    const answers = new Map([['answer_real', null]])

    const guesses = new Map([
      ['player2', 'answer_real'], // Correct
      ['player3', 'answer_real'], // Correct
      ['player4', 'answer_real'], // Correct
    ])

    const scores = calculateRoundScores(drawerId, realAnswerId, answers, guesses)

    expect(scores.get(drawerId)?.drawerBonus).toBe(3000) // 3 correct × 1000
    expect(scores.get(drawerId)?.totalEarned).toBe(3000)
  })

  it('should award 500 points per fooled player for fake answers', () => {
    const drawerId = 'player1'
    const realAnswerId = 'answer_real'

    const answers = new Map([
      ['answer_real', null],
      ['answer_fake1', 'player2'], // Fake by player2
    ])

    const guesses = new Map([
      ['player3', 'answer_fake1'], // Fooled by player2
      ['player4', 'answer_fake1'], // Fooled by player2
    ])

    const scores = calculateRoundScores(drawerId, realAnswerId, answers, guesses)

    expect(scores.get('player2')?.deceptionBonus).toBe(1000) // 2 fooled × 500
    expect(scores.get('player2')?.totalEarned).toBe(1000)
  })

  it('should handle complex scenario with all scoring types', () => {
    const drawerId = 'drawer'
    const realAnswerId = 'real'

    const answers = new Map([
      ['real', null],
      ['fake1', 'player1'],
      ['fake2', 'player2'],
    ])

    const guesses = new Map([
      ['player1', 'real'], // Correct: +1000
      ['player2', 'fake1'], // Wrong, fooled by player1
      ['player3', 'fake1'], // Wrong, fooled by player1
      ['player4', 'real'], // Correct: +1000
    ])

    const scores = calculateRoundScores(drawerId, realAnswerId, answers, guesses)

    // Player1: Correct guess + fooled 2 players
    expect(scores.get('player1')?.correctGuesses).toBe(1000)
    expect(scores.get('player1')?.deceptionBonus).toBe(1000) // 2 × 500
    expect(scores.get('player1')?.totalEarned).toBe(2000)

    // Player2: Fooled by player1, no points
    expect(scores.get('player2')?.totalEarned).toBe(0)

    // Player4: Correct guess only
    expect(scores.get('player4')?.correctGuesses).toBe(1000)
    expect(scores.get('player4')?.totalEarned).toBe(1000)

    // Drawer: 2 correct guesses
    expect(scores.get(drawerId)?.drawerBonus).toBe(2000) // 2 × 1000
    expect(scores.get(drawerId)?.totalEarned).toBe(2000)
  })

  it('should not award points to drawer for their own guess', () => {
    const drawerId = 'drawer'
    const realAnswerId = 'real'

    const answers = new Map([['real', null]])

    const guesses = new Map([
      ['drawer', 'real'], // Drawer shouldn't guess, but test the logic
    ])

    const scores = calculateRoundScores(drawerId, realAnswerId, answers, guesses)

    // Drawer should not get correct guess points
    expect(scores.get(drawerId)?.correctGuesses).toBe(0)
  })

  it('should handle zero correct guesses', () => {
    const drawerId = 'drawer'
    const realAnswerId = 'real'

    const answers = new Map([
      ['real', null],
      ['fake1', 'player1'],
    ])

    const guesses = new Map([
      ['player2', 'fake1'], // All wrong
      ['player3', 'fake1'],
    ])

    const scores = calculateRoundScores(drawerId, realAnswerId, answers, guesses)

    // Drawer gets nothing
    expect(scores.get(drawerId)?.drawerBonus).toBe(0)

    // Player1 gets deception bonus
    expect(scores.get('player1')?.deceptionBonus).toBe(1000) // 2 × 500
  })
})

describe('generateTurnOrder', () => {
  it('should include all connected non-spectator players', () => {
    const players: Player[] = [
      {
        id: '1',
        name: 'Alice',
        color: '#FF0000',
        avatar: '',
        score: 0,
        isSpectator: false,
        connected: true,
        isHost: true,
      },
      {
        id: '2',
        name: 'Bob',
        color: '#00FF00',
        avatar: '',
        score: 0,
        isSpectator: false,
        connected: true,
        isHost: false,
      },
      {
        id: '3',
        name: 'Charlie',
        color: '#0000FF',
        avatar: '',
        score: 0,
        isSpectator: true, // Spectator
        connected: true,
        isHost: false,
      },
    ]

    const order = generateTurnOrder(players)

    expect(order.length).toBe(2) // Only Alice and Bob
    expect(order).toContain('1')
    expect(order).toContain('2')
    expect(order).not.toContain('3') // Charlie is spectator
  })

  it('should exclude disconnected players', () => {
    const players: Player[] = [
      {
        id: '1',
        name: 'Alice',
        color: '#FF0000',
        avatar: '',
        score: 0,
        isSpectator: false,
        connected: true,
        isHost: true,
      },
      {
        id: '2',
        name: 'Bob',
        color: '#00FF00',
        avatar: '',
        score: 0,
        isSpectator: false,
        connected: false, // Disconnected
        isHost: false,
      },
    ]

    const order = generateTurnOrder(players)

    expect(order.length).toBe(1)
    expect(order).toContain('1')
    expect(order).not.toContain('2')
  })
})

describe('getNextPhase', () => {
  it('should progress through phases normally', () => {
    expect(getNextPhase('lobby', 1, 3)).toBe('drawing')
    expect(getNextPhase('drawing', 1, 3)).toBe('submitting')
    expect(getNextPhase('submitting', 1, 3)).toBe('guessing')
    expect(getNextPhase('guessing', 1, 3)).toBe('recap')
  })

  it('should go to final phase after last round', () => {
    expect(getNextPhase('recap', 3, 3)).toBe('final')
  })

  it('should continue to next round if not finished', () => {
    expect(getNextPhase('recap', 2, 3)).toBe('drawing')
  })
})

describe('getPhaseTimer', () => {
  const settings: GameSettings = {
    rounds: 5,
    drawTime: 90,
    guessTime: 45,
  }

  it('should return correct timer for each phase', () => {
    expect(getPhaseTimer('drawing', settings)).toBe(90)
    expect(getPhaseTimer('submitting', settings)).toBe(30)
    expect(getPhaseTimer('guessing', settings)).toBe(45)
    expect(getPhaseTimer('recap', settings)).toBe(15)
    expect(getPhaseTimer('lobby', settings)).toBe(0)
    expect(getPhaseTimer('final', settings)).toBe(0)
  })
})

describe('validateGameSettings', () => {
  it('should validate correct settings', () => {
    const result = validateGameSettings({
      rounds: 5,
      drawTime: 90,
      guessTime: 45,
    })

    expect(result.valid).toBe(true)
  })

  it('should reject invalid rounds', () => {
    const result = validateGameSettings({
      rounds: 8, // Invalid
      drawTime: 90,
      guessTime: 45,
    })

    expect(result.valid).toBe(false)
    expect(result.error).toContain('Rounds')
  })

  it('should reject invalid draw time', () => {
    const result = validateGameSettings({
      rounds: 5,
      drawTime: 100, // Invalid
      guessTime: 45,
    })

    expect(result.valid).toBe(false)
    expect(result.error).toContain('Draw time')
  })

  it('should reject invalid guess time', () => {
    const result = validateGameSettings({
      rounds: 5,
      drawTime: 90,
      guessTime: 50, // Invalid
    })

    expect(result.valid).toBe(false)
    expect(result.error).toContain('Guess time')
  })
})

describe('canStartGame', () => {
  it('should allow game with minimum players', () => {
    const players: Player[] = [
      {
        id: '1',
        name: 'Alice',
        color: '#FF0000',
        avatar: '',
        score: 0,
        isSpectator: false,
        connected: true,
        isHost: true,
      },
      {
        id: '2',
        name: 'Bob',
        color: '#00FF00',
        avatar: '',
        score: 0,
        isSpectator: false,
        connected: true,
        isHost: false,
      },
    ]

    const result = canStartGame(players)

    expect(result.canStart).toBe(true)
  })

  it('should reject game with insufficient players', () => {
    const players: Player[] = [
      {
        id: '1',
        name: 'Alice',
        color: '#FF0000',
        avatar: '',
        score: 0,
        isSpectator: false,
        connected: true,
        isHost: true,
      },
    ]

    const result = canStartGame(players)

    expect(result.canStart).toBe(false)
    expect(result.error).toContain('at least 2 players')
  })
})

describe('getNextDrawer', () => {
  it('should rotate through players', () => {
    const order = ['player1', 'player2', 'player3']
    const connected = new Set(['player1', 'player2', 'player3'])

    expect(getNextDrawer('player1', order, connected)).toBe('player2')
    expect(getNextDrawer('player2', order, connected)).toBe('player3')
    expect(getNextDrawer('player3', order, connected)).toBe('player1') // Wrap around
  })

  it('should skip disconnected players', () => {
    const order = ['player1', 'player2', 'player3']
    const connected = new Set(['player1', 'player3']) // player2 disconnected

    expect(getNextDrawer('player1', order, connected)).toBe('player3') // Skip player2
  })

  it('should return null if no connected players', () => {
    const order = ['player1', 'player2']
    const connected = new Set<string>() // All disconnected

    expect(getNextDrawer('player1', order, connected)).toBeNull()
  })
})

describe('sortPlayersByScore', () => {
  it('should sort players by score descending', () => {
    const players: Player[] = [
      {
        id: '1',
        name: 'Alice',
        color: '#FF0000',
        avatar: '',
        score: 1000,
        isSpectator: false,
        connected: true,
        isHost: false,
      },
      {
        id: '2',
        name: 'Bob',
        color: '#00FF00',
        avatar: '',
        score: 2000,
        isSpectator: false,
        connected: true,
        isHost: false,
      },
      {
        id: '3',
        name: 'Charlie',
        color: '#0000FF',
        avatar: '',
        score: 1500,
        isSpectator: false,
        connected: true,
        isHost: false,
      },
    ]

    const sorted = sortPlayersByScore(players)

    expect(sorted[0].id).toBe('2') // Bob (2000)
    expect(sorted[1].id).toBe('3') // Charlie (1500)
    expect(sorted[2].id).toBe('1') // Alice (1000)
  })
})

describe('getWinners', () => {
  it('should return single winner', () => {
    const players: Player[] = [
      {
        id: '1',
        name: 'Alice',
        color: '#FF0000',
        avatar: '',
        score: 2000,
        isSpectator: false,
        connected: true,
        isHost: false,
      },
      {
        id: '2',
        name: 'Bob',
        color: '#00FF00',
        avatar: '',
        score: 1000,
        isSpectator: false,
        connected: true,
        isHost: false,
      },
    ]

    const winners = getWinners(players)

    expect(winners.length).toBe(1)
    expect(winners[0].id).toBe('1')
  })

  it('should return multiple winners in case of tie', () => {
    const players: Player[] = [
      {
        id: '1',
        name: 'Alice',
        color: '#FF0000',
        avatar: '',
        score: 2000,
        isSpectator: false,
        connected: true,
        isHost: false,
      },
      {
        id: '2',
        name: 'Bob',
        color: '#00FF00',
        avatar: '',
        score: 2000,
        isSpectator: false,
        connected: true,
        isHost: false,
      },
      {
        id: '3',
        name: 'Charlie',
        color: '#0000FF',
        avatar: '',
        score: 1000,
        isSpectator: false,
        connected: true,
        isHost: false,
      },
    ]

    const winners = getWinners(players)

    expect(winners.length).toBe(2)
    expect(winners.map((w) => w.id)).toContain('1')
    expect(winners.map((w) => w.id)).toContain('2')
  })
})

describe('isValidRoomCode', () => {
  it('should validate correct format', () => {
    expect(isValidRoomCode('ABC123')).toBe(true)
    expect(isValidRoomCode('XYZ999')).toBe(true)
  })

  it('should reject invalid formats', () => {
    expect(isValidRoomCode('abc123')).toBe(false) // Lowercase
    expect(isValidRoomCode('AB123')).toBe(false) // Too short
    expect(isValidRoomCode('ABCD123')).toBe(false) // Too long
    expect(isValidRoomCode('A1C123')).toBe(false) // Number in letter section
    expect(isValidRoomCode('ABC12D')).toBe(false) // Letter in number section
  })
})

describe('generateRoomCode', () => {
  it('should generate valid room code', () => {
    const code = generateRoomCode()

    expect(code.length).toBe(6)
    expect(isValidRoomCode(code)).toBe(true)
  })

  it('should generate different codes', () => {
    const code1 = generateRoomCode()
    const code2 = generateRoomCode()
    const code3 = generateRoomCode()

    // Very unlikely to get duplicates
    expect(new Set([code1, code2, code3]).size).toBe(3)
  })
})

describe('canSubmitFakeAnswer', () => {
  it('should allow non-drawer during submitting phase', () => {
    expect(canSubmitFakeAnswer('player1', 'player2', 'submitting')).toBe(true)
  })

  it('should not allow drawer to submit fake answer', () => {
    expect(canSubmitFakeAnswer('drawer', 'drawer', 'submitting')).toBe(false)
  })

  it('should not allow submission in wrong phase', () => {
    expect(canSubmitFakeAnswer('player1', 'player2', 'drawing')).toBe(false)
    expect(canSubmitFakeAnswer('player1', 'player2', 'guessing')).toBe(false)
  })
})

describe('canSubmitGuess', () => {
  it('should allow non-drawer during guessing phase', () => {
    expect(canSubmitGuess('player1', 'player2', 'guessing')).toBe(true)
  })

  it('should not allow drawer to submit guess', () => {
    expect(canSubmitGuess('drawer', 'drawer', 'guessing')).toBe(false)
  })

  it('should not allow guess in wrong phase', () => {
    expect(canSubmitGuess('player1', 'player2', 'drawing')).toBe(false)
    expect(canSubmitGuess('player1', 'player2', 'submitting')).toBe(false)
  })
})

describe('getSubmissionProgress', () => {
  it('should calculate progress percentage', () => {
    expect(getSubmissionProgress(10, 5)).toBe(50)
    expect(getSubmissionProgress(10, 10)).toBe(100)
    expect(getSubmissionProgress(10, 0)).toBe(0)
  })

  it('should cap at 100%', () => {
    expect(getSubmissionProgress(10, 15)).toBe(100)
  })

  it('should handle zero expected count', () => {
    expect(getSubmissionProgress(0, 5)).toBe(100)
  })
})
