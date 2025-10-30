/**
 * Stores Index
 * Central export point for all Zustand stores
 */

// Game Store
export {
  useGameStore,
  useGamePhase,
  useCurrentRound,
  useCurrentDrawer,
  useRoomCode,
  useTimer,
  useGameSettings,
  useIsHost,
  useIsGameActive,
  useCurrentPrompt,
  useRoundPrompts,
  useActivePlayers,
  usePlayerPrompt,
} from './gameStore'

// Player Store
export {
  usePlayerStore,
  useLocalPlayer,
  usePlayers,
  useLeaderboard,
  usePlayerCount,
  usePlayer,
  useIsLocalPlayerHost,
  usePlayerColors,
} from './playerStore'

// Drawing Store
export {
  useDrawingStore,
  useStrokes,
  useCurrentStroke,
  useBrushSettings,
  useIsDrawing,
  useDrawingHistory,
  useAllStrokes,
  usePlayerDrawings,
  useCurrentViewingPlayerId,
  usePlayerDrawing,
  useViewingStrokes,
} from './drawingStore'

// Submission Store
export {
  useSubmissionStore,
  useFakeAnswers,
  useGuesses,
  useCurrentDrawingId,
  useCurrentDrawingAnswers,
  useSelectedAnswer,
  useDrawingFakeAnswers,
  useDrawingGuesses,
  useHasSubmittedFake,
  useHasSubmittedGuess,
  useSubmissionProgress,
  useGuessProgress,
  useScoreBreakdown,
} from './submissionStore'

/**
 * Note: Store types can be inferred from the hooks
 * Example: type GameStoreType = ReturnType<typeof useGameStore.getState>
 */
