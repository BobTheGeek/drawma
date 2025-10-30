/**
 * Services Index
 *
 * Centralized exports for all Firebase services
 */

// Authentication
export {
  signInAnonymously,
  getCurrentUser,
  onAuthStateChanged,
  ensureAuthenticated,
  getUserId,
  isAuthenticated,
} from './auth'

// Firestore - Game Management
export {
  createGame,
  joinGame,
  leaveGame,
  updateGamePhase,
  startRound,
  submitFakeAnswer,
  submitGuess,
  saveDrawing,
  updatePlayerScore,
  saveRoundScores,
  updatePlayerConnection,
  getGame,
  getPlayers,
  getPlayer,
  getRound,
  subscribeToGame,
  subscribeToPlayers,
  subscribeToRound,
  deleteGame,
} from './firestore'

// Realtime Database - Drawing Sync
export {
  saveStroke,
  clearDrawing,
  clearRoomDrawings,
  subscribeToDrawing,
  getDrawing,
  setDrawing,
} from './realtime'

// Prompts
export {
  getRandomPrompt,
  getPrompt,
  getRandomPrompts,
  getAllPrompts,
  getPromptCount,
} from './prompts'

// Presence - Connection Tracking
export {
  setupPresence,
  subscribeToPresence,
  isPlayerOnline,
  getOnlinePlayers,
  setPlayerOffline,
  clearRoomPresence,
  type PresenceStatus,
} from './presence'

// Reconnection - Session Management
export {
  saveSessionToLocal,
  getStoredSession,
  clearSession,
  isSessionExpired,
  attemptReconnect,
  checkForExistingSession,
  getReconnectionTimeout,
  createReconnectionTimer,
  cancelReconnectionTimer,
  setupCrossTabSync,
  notifySessionEnded,
  type SessionData,
  type ReconnectionResult,
} from './reconnection'
