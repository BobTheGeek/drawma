import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import type { Answer, ScoreBreakdown } from '../types'
import {
  submitFakeAnswerForDrawing,
  submitGuessForDrawing,
  getDrawingFakeAnswers,
  getDrawingGuesses,
} from '../services/firestore'

/**
 * Submission Store State Interface
 * Manages fake answers, guesses, and score calculations for multi-player simultaneous drawing
 */
interface SubmissionState {
  // Multi-player fake answers structure
  // First key: drawingId (playerId whose drawing it is)
  // Second key: submitterId (playerId who submitted the fake answer)
  // Value: fake answer text
  fakeAnswers: Record<string, Record<string, string>>

  // Multi-player guesses structure
  // First key: drawingId (playerId whose drawing it is)
  // Second key: guesserId (playerId who made the guess)
  // Value: answerId (either "real_prompt" or submitterId of fake answer)
  guesses: Record<string, Record<string, string>>

  // Current drawing being viewed (for carousel navigation)
  currentDrawingId: string | null

  // Mixed answers for current drawing being guessed (real + fake, randomized)
  currentDrawingAnswers: Answer[]

  // Selected answer for local player on current drawing (UI state)
  selectedAnswer: string | null

  // Submission tracking for local player
  // Maps drawingId -> boolean (has submitted fake answer for this drawing)
  submittedFakeAnswers: Record<string, boolean>

  // Guess tracking for local player
  // Maps drawingId -> boolean (has submitted guess for this drawing)
  submittedGuesses: Record<string, boolean>

  // Score breakdown for recap phase (per drawing)
  scoreBreakdown: ScoreBreakdown[]
}

/**
 * Submission Store Actions Interface
 */
interface SubmissionActions {
  /**
   * Submit a fake answer for a specific drawing
   * @param roomCode - The room code
   * @param roundNumber - Current round number
   * @param drawingId - The drawing ID (drawer's playerId)
   * @param submitterId - The player submitting the fake answer
   * @param answer - The fake answer text
   */
  submitFakeAnswer: (
    roomCode: string,
    roundNumber: number,
    drawingId: string,
    submitterId: string,
    answer: string
  ) => Promise<void>

  /**
   * Submit a guess for a specific drawing
   * @param roomCode - The room code
   * @param roundNumber - Current round number
   * @param drawingId - The drawing ID (drawer's playerId)
   * @param guesserId - The player making the guess
   * @param answerId - The answer ID being guessed
   */
  submitGuess: (
    roomCode: string,
    roundNumber: number,
    drawingId: string,
    guesserId: string,
    answerId: string
  ) => Promise<void>

  /**
   * Set which drawing is currently being viewed
   * @param drawingId - The drawing ID (playerId)
   */
  setCurrentDrawing: (drawingId: string | null) => void

  /**
   * Set the locally selected answer (before submitting)
   * @param answerId - The answer ID
   */
  setSelectedAnswer: (answerId: string | null) => void

  /**
   * Prepare answers for a specific drawing in the guessing phase
   * Mixes real prompt with fake answers and randomizes
   * @param drawingId - The drawing ID (drawer's playerId)
   * @param realPrompt - The actual drawing prompt
   */
  prepareAnswersForDrawing: (drawingId: string, realPrompt: string) => void

  /**
   * Get submission progress for local player
   * @param totalDrawings - Total number of drawings to submit for
   * @returns Object with submission counts
   */
  getSubmissionProgress: (totalDrawings: number) => {
    submitted: number
    total: number
    percentage: number
  }

  /**
   * Get guess progress for local player
   * @param totalDrawings - Total number of drawings to guess on
   * @returns Object with guess counts
   */
  getGuessProgress: (totalDrawings: number) => {
    submitted: number
    total: number
    percentage: number
  }

  /**
   * Check if local player has submitted fake answer for a drawing
   * @param drawingId - The drawing ID
   */
  hasSubmittedFakeForDrawing: (drawingId: string) => boolean

  /**
   * Check if local player has submitted guess for a drawing
   * @param drawingId - The drawing ID
   */
  hasSubmittedGuessForDrawing: (drawingId: string) => boolean

  /**
   * Load fake answers for a specific drawing from Firebase
   * @param roomCode - The room code
   * @param roundNumber - Round number
   * @param drawingId - The drawing ID
   */
  loadFakeAnswersForDrawing: (
    roomCode: string,
    roundNumber: number,
    drawingId: string
  ) => Promise<void>

  /**
   * Load guesses for a specific drawing from Firebase
   * @param roomCode - The room code
   * @param roundNumber - Round number
   * @param drawingId - The drawing ID
   */
  loadGuessesForDrawing: (
    roomCode: string,
    roundNumber: number,
    drawingId: string
  ) => Promise<void>

  /**
   * Clear submissions for next round
   */
  clearSubmissions: () => void

  /**
   * Reset submission store to initial state
   */
  reset: () => void
}

/**
 * Combined Submission Store Type
 */
type SubmissionStore = SubmissionState & SubmissionActions

/**
 * Initial state
 */
const initialState: SubmissionState = {
  fakeAnswers: {},
  guesses: {},
  currentDrawingId: null,
  currentDrawingAnswers: [],
  selectedAnswer: null,
  submittedFakeAnswers: {},
  submittedGuesses: {},
  scoreBreakdown: [],
}

/**
 * Shuffle array using Fisher-Yates algorithm
 */
function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled
}

/**
 * Main Submission Store
 * Manages fake answers, guessing, and scoring logic
 *
 * Scoring Rules:
 * 1. Each player who guessed correctly: +1000 pts
 * 2. Drawer gets: +1000 pts × (number of correct guesses)
 * 3. Each player whose fake answer fooled someone: +500 pts × (number fooled)
 *
 * Features:
 * - Answer randomization for fair guessing
 * - Exact score calculation per spec
 * - Round statistics tracking
 * - Firebase synchronization
 *
 * Integration Notes:
 * - Fake answers submitted during 'submitting' phase
 * - Guesses submitted during 'guessing' phase
 * - Score calculation happens at end of 'guessing' phase
 * - Scores are then applied to players via playerStore
 */
export const useSubmissionStore = create<SubmissionStore>()(
  devtools(
    (set, get) => ({
      ...initialState,

      submitFakeAnswer: async (
        roomCode: string,
        roundNumber: number,
        drawingId: string,
        submitterId: string,
        answer: string
      ) => {
        // Validate answer
        if (!answer.trim()) {
          console.error('Cannot submit empty answer')
          return
        }

        try {
          // Submit to Firebase
          await submitFakeAnswerForDrawing(
            roomCode,
            roundNumber,
            drawingId,
            submitterId,
            answer.trim()
          )

          // Update local state
          const { fakeAnswers, submittedFakeAnswers } = get()

          const updatedFakeAnswers = {
            ...fakeAnswers,
            [drawingId]: {
              ...(fakeAnswers[drawingId] || {}),
              [submitterId]: answer.trim(),
            },
          }

          set({
            fakeAnswers: updatedFakeAnswers,
            submittedFakeAnswers: {
              ...submittedFakeAnswers,
              [drawingId]: true,
            },
          }, false, 'submission/submitFake')
        } catch (error) {
          console.error('Failed to submit fake answer:', error)
          throw error
        }
      },

      submitGuess: async (
        roomCode: string,
        roundNumber: number,
        drawingId: string,
        guesserId: string,
        answerId: string
      ) => {
        try {
          // Submit to Firebase
          await submitGuessForDrawing(
            roomCode,
            roundNumber,
            drawingId,
            guesserId,
            answerId
          )

          // Update local state
          const { guesses, submittedGuesses } = get()

          const updatedGuesses = {
            ...guesses,
            [drawingId]: {
              ...(guesses[drawingId] || {}),
              [guesserId]: answerId,
            },
          }

          set({
            guesses: updatedGuesses,
            submittedGuesses: {
              ...submittedGuesses,
              [drawingId]: true,
            },
          }, false, 'submission/submitGuess')
        } catch (error) {
          console.error('Failed to submit guess:', error)
          throw error
        }
      },

      setCurrentDrawing: (drawingId: string | null) => {
        set({
          currentDrawingId: drawingId,
          selectedAnswer: null, // Reset selection when changing drawings
        }, false, 'submission/setCurrentDrawing')
      },

      setSelectedAnswer: (answerId: string | null) => {
        set({
          selectedAnswer: answerId,
        }, false, 'submission/selectAnswer')
      },

      prepareAnswersForDrawing: (drawingId: string, realPrompt: string) => {
        const { fakeAnswers } = get()

        // Get fake answers for this specific drawing
        const drawingFakeAnswers = fakeAnswers[drawingId] || {}

        // Create answer objects
        const answersList: Answer[] = []

        // Add the real prompt
        answersList.push({
          id: 'real_prompt',
          text: realPrompt,
          isCorrect: true,
        })

        // Add fake answers for this drawing
        Object.entries(drawingFakeAnswers).forEach(([submitterId, text]) => {
          answersList.push({
            id: submitterId, // Use submitterId as answerId for tracking
            text,
            isCorrect: false,
            submittedBy: submitterId,
          })
        })

        // Shuffle answers for randomization
        const shuffled = shuffleArray(answersList)

        set({
          currentDrawingAnswers: shuffled,
        }, false, 'submission/prepareAnswers')
      },

      getSubmissionProgress: (totalDrawings: number) => {
        const { submittedFakeAnswers } = get()
        const submitted = Object.keys(submittedFakeAnswers).filter((id) => submittedFakeAnswers[id]).length
        return {
          submitted,
          total: totalDrawings,
          percentage: totalDrawings > 0 ? Math.round((submitted / totalDrawings) * 100) : 0,
        }
      },

      getGuessProgress: (totalDrawings: number) => {
        const { submittedGuesses } = get()
        const submitted = Object.keys(submittedGuesses).filter((id) => submittedGuesses[id]).length
        return {
          submitted,
          total: totalDrawings,
          percentage: totalDrawings > 0 ? Math.round((submitted / totalDrawings) * 100) : 0,
        }
      },

      hasSubmittedFakeForDrawing: (drawingId: string) => {
        const { submittedFakeAnswers } = get()
        return submittedFakeAnswers[drawingId] === true
      },

      hasSubmittedGuessForDrawing: (drawingId: string) => {
        const { submittedGuesses } = get()
        return submittedGuesses[drawingId] === true
      },

      loadFakeAnswersForDrawing: async (
        roomCode: string,
        roundNumber: number,
        drawingId: string
      ) => {
        try {
          const drawingFakeAnswers = await getDrawingFakeAnswers(roomCode, roundNumber, drawingId)

          set({
            fakeAnswers: {
              ...get().fakeAnswers,
              [drawingId]: drawingFakeAnswers,
            },
          }, false, 'submission/loadFakeAnswers')
        } catch (error) {
          console.error('Failed to load fake answers:', error)
          throw error
        }
      },

      loadGuessesForDrawing: async (
        roomCode: string,
        roundNumber: number,
        drawingId: string
      ) => {
        try {
          const drawingGuesses = await getDrawingGuesses(roomCode, roundNumber, drawingId)

          set({
            guesses: {
              ...get().guesses,
              [drawingId]: drawingGuesses,
            },
          }, false, 'submission/loadGuesses')
        } catch (error) {
          console.error('Failed to load guesses:', error)
          throw error
        }
      },

      clearSubmissions: () => {
        set({
          fakeAnswers: {},
          guesses: {},
          currentDrawingId: null,
          currentDrawingAnswers: [],
          selectedAnswer: null,
          submittedFakeAnswers: {},
          submittedGuesses: {},
        }, false, 'submission/clear')
      },


      reset: () => {
        set(initialState, false, 'submission/reset')
      },
    }),
    { name: 'SubmissionStore' }
  )
)

/**
 * Selector hooks for optimal performance
 */

/** Get all fake answers (multi-drawing structure) */
export const useFakeAnswers = () => useSubmissionStore((state) => state.fakeAnswers)

/** Get all guesses (multi-drawing structure) */
export const useGuesses = () => useSubmissionStore((state) => state.guesses)

/** Get current drawing ID being viewed */
export const useCurrentDrawingId = () => useSubmissionStore((state) => state.currentDrawingId)

/** Get answers for current drawing in guessing phase */
export const useCurrentDrawingAnswers = () =>
  useSubmissionStore((state) => state.currentDrawingAnswers)

/** Get selected answer for current drawing */
export const useSelectedAnswer = () => useSubmissionStore((state) => state.selectedAnswer)

/** Get fake answers for a specific drawing */
export const useDrawingFakeAnswers = (drawingId: string) =>
  useSubmissionStore((state) => state.fakeAnswers[drawingId] || {})

/** Get guesses for a specific drawing */
export const useDrawingGuesses = (drawingId: string) =>
  useSubmissionStore((state) => state.guesses[drawingId] || {})

/** Check if local player has submitted fake answer for specific drawing */
export const useHasSubmittedFake = (drawingId: string) =>
  useSubmissionStore((state) => state.hasSubmittedFakeForDrawing(drawingId))

/** Check if local player has submitted guess for specific drawing */
export const useHasSubmittedGuess = (drawingId: string) =>
  useSubmissionStore((state) => state.hasSubmittedGuessForDrawing(drawingId))

/** Get submission progress for local player */
export const useSubmissionProgress = (totalDrawings: number) =>
  useSubmissionStore((state) => state.getSubmissionProgress(totalDrawings))

/** Get guess progress for local player */
export const useGuessProgress = (totalDrawings: number) =>
  useSubmissionStore((state) => state.getGuessProgress(totalDrawings))

/** Get score breakdown for recap */
export const useScoreBreakdown = () => useSubmissionStore((state) => state.scoreBreakdown)
