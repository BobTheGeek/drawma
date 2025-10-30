import type { Player } from '../../src/types'

export const mockPlayer1: Player = {
  id: 'player1',
  name: 'Alice',
  color: '#FF6B6B',
  avatar: 'data:image/png;base64,mock',
  score: 0,
  isSpectator: false,
  connected: true,
  isHost: true,
}

export const mockPlayer2: Player = {
  id: 'player2',
  name: 'Bob',
  color: '#4ECDC4',
  avatar: 'data:image/png;base64,mock',
  score: 0,
  isSpectator: false,
  connected: true,
  isHost: false,
}

export const mockPlayer3: Player = {
  id: 'player3',
  name: 'Charlie',
  color: '#FFE66D',
  avatar: 'data:image/png;base64,mock',
  score: 0,
  isSpectator: false,
  connected: true,
  isHost: false,
}

export const mockSpectator: Player = {
  id: 'spectator1',
  name: 'Observer',
  color: '#A8E6CF',
  avatar: 'data:image/png;base64,mock',
  score: 0,
  isSpectator: true,
  connected: true,
  isHost: false,
}

export const mockDisconnectedPlayer: Player = {
  id: 'player4',
  name: 'Dave',
  color: '#FF8B94',
  avatar: 'data:image/png;base64,mock',
  score: 0,
  isSpectator: false,
  connected: false,
  isHost: false,
}

export const mockPlayerWithScore: Player = {
  id: 'player5',
  name: 'Eve',
  color: '#C7CEEA',
  avatar: 'data:image/png;base64,mock',
  score: 2500,
  isSpectator: false,
  connected: true,
  isHost: false,
}

export const createMockPlayer = (overrides?: Partial<Player>): Player => ({
  id: `player_${Math.random().toString(36).substr(2, 9)}`,
  name: 'Test Player',
  color: '#FF6B6B',
  avatar: 'data:image/png;base64,mock',
  score: 0,
  isSpectator: false,
  connected: true,
  isHost: false,
  ...overrides,
})

export const mockPlayers = [mockPlayer1, mockPlayer2, mockPlayer3]
export const mockPlayersWithSpectator = [...mockPlayers, mockSpectator]
