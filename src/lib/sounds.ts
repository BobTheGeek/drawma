/**
 * Sound System for Drawma
 *
 * Uses Web Audio API to generate and play programmatic sound effects.
 * All sounds are synthesized using oscillators and envelopes for a retro,
 * playful feel without needing audio files.
 *
 * Features:
 * - Programmatic sound generation
 * - Volume control (0-1)
 * - Mute toggle with localStorage persistence
 * - Non-blocking audio playback
 */

type SoundName =
  | 'timer-warning'
  | 'answer-submit'
  | 'correct-answer'
  | 'points-awarded'
  | 'round-transition'
  | 'winner-celebration'
  | 'button-click'
  | 'player-join'

interface SoundConfig {
  name: SoundName
  generator: (audioContext: AudioContext, destination: GainNode) => void
}

// Global audio context and state
let audioContext: AudioContext | null = null
let masterGainNode: GainNode | null = null
let isMutedState = false
let volumeLevel = 0.5

const STORAGE_KEY = 'drawma-audio-muted'
const VOLUME_KEY = 'drawma-audio-volume'

/**
 * Initialize the audio system
 * Must be called after user interaction due to browser autoplay policies
 */
export function initSounds(): void {
  if (audioContext) return // Already initialized

  try {
    // Load persisted settings
    const storedMute = localStorage.getItem(STORAGE_KEY)
    if (storedMute !== null) {
      isMutedState = storedMute === 'true'
    }

    const storedVolume = localStorage.getItem(VOLUME_KEY)
    if (storedVolume !== null) {
      volumeLevel = parseFloat(storedVolume)
    }

    // Create audio context (will be resumed on first user interaction)
    audioContext = new AudioContext()
    masterGainNode = audioContext.createGain()
    masterGainNode.connect(audioContext.destination)

    // Apply initial volume
    masterGainNode.gain.value = isMutedState ? 0 : volumeLevel

    console.log('[Sounds] Audio system initialized')
  } catch (error) {
    console.error('[Sounds] Failed to initialize:', error)
  }
}

/**
 * Resume audio context if it's suspended (needed for browser autoplay policies)
 */
async function resumeAudioContext(): Promise<void> {
  if (audioContext && audioContext.state === 'suspended') {
    try {
      await audioContext.resume()
    } catch (error) {
      console.warn('[Sounds] Failed to resume audio context:', error)
    }
  }
}

/**
 * Play a sound effect by name
 */
export async function playSound(soundName: SoundName): Promise<void> {
  if (!audioContext || !masterGainNode) {
    initSounds()
  }

  if (!audioContext || !masterGainNode) {
    console.warn('[Sounds] Audio context not available')
    return
  }

  // Resume context if needed
  await resumeAudioContext()

  if (isMutedState) {
    return // Silently skip when muted
  }

  try {
    const soundConfig = soundLibrary.find((s) => s.name === soundName)
    if (!soundConfig) {
      console.warn(`[Sounds] Sound "${soundName}" not found`)
      return
    }

    // Generate and play the sound
    soundConfig.generator(audioContext, masterGainNode)
  } catch (error) {
    console.warn(`[Sounds] Failed to play "${soundName}":`, error)
    // Fail silently - never block gameplay
  }
}

/**
 * Toggle mute state
 */
export function toggleMute(): void {
  isMutedState = !isMutedState
  localStorage.setItem(STORAGE_KEY, String(isMutedState))

  if (masterGainNode) {
    masterGainNode.gain.value = isMutedState ? 0 : volumeLevel
  }
}

/**
 * Set volume level (0-1)
 */
export function setVolume(volume: number): void {
  volumeLevel = Math.max(0, Math.min(1, volume))
  localStorage.setItem(VOLUME_KEY, String(volumeLevel))

  if (masterGainNode && !isMutedState) {
    masterGainNode.gain.value = volumeLevel
  }
}

/**
 * Get current mute state
 */
export function isMuted(): boolean {
  return isMutedState
}

/**
 * Get current volume level (0-1)
 */
export function getVolume(): number {
  return volumeLevel
}

// =============================================================================
// Sound Generators
// =============================================================================

/**
 * Helper to create an ADSR envelope
 */
function createEnvelope(
  gainNode: GainNode,
  startTime: number,
  attack: number,
  decay: number,
  sustain: number,
  release: number,
  maxGain = 0.3
): void {
  const { gain } = gainNode
  gain.setValueAtTime(0, startTime)
  gain.linearRampToValueAtTime(maxGain, startTime + attack)
  gain.linearRampToValueAtTime(sustain * maxGain, startTime + attack + decay)
  gain.setValueAtTime(sustain * maxGain, startTime + attack + decay + 0.1)
  gain.linearRampToValueAtTime(0, startTime + attack + decay + release)
}

/**
 * Button click sound - soft pop
 */
function generateButtonClick(ctx: AudioContext, destination: GainNode): void {
  const now = ctx.currentTime
  const duration = 0.08

  // Create oscillator for click
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()

  osc.connect(gain)
  gain.connect(destination)

  osc.frequency.setValueAtTime(800, now)
  osc.frequency.exponentialRampToValueAtTime(400, now + duration)

  gain.gain.setValueAtTime(0.15, now)
  gain.gain.exponentialRampToValueAtTime(0.01, now + duration)

  osc.start(now)
  osc.stop(now + duration)
}

/**
 * Timer warning sound - urgent beep
 */
function generateTimerWarning(ctx: AudioContext, destination: GainNode): void {
  const now = ctx.currentTime
  const duration = 0.15

  const osc = ctx.createOscillator()
  const gain = ctx.createGain()

  osc.connect(gain)
  gain.connect(destination)

  osc.frequency.setValueAtTime(880, now) // A5 - higher pitched for urgency
  osc.type = 'square'

  gain.gain.setValueAtTime(0.2, now)
  gain.gain.exponentialRampToValueAtTime(0.01, now + duration)

  osc.start(now)
  osc.stop(now + duration)
}

/**
 * Answer submit sound - satisfying pop with pitch rise
 */
function generateAnswerSubmit(ctx: AudioContext, destination: GainNode): void {
  const now = ctx.currentTime
  const duration = 0.2

  const osc = ctx.createOscillator()
  const gain = ctx.createGain()

  osc.connect(gain)
  gain.connect(destination)

  osc.frequency.setValueAtTime(300, now)
  osc.frequency.exponentialRampToValueAtTime(600, now + duration * 0.3)
  osc.type = 'sine'

  gain.gain.setValueAtTime(0.25, now)
  gain.gain.exponentialRampToValueAtTime(0.01, now + duration)

  osc.start(now)
  osc.stop(now + duration)
}

/**
 * Correct answer sound - bright success chime
 */
function generateCorrectAnswer(ctx: AudioContext, destination: GainNode): void {
  const now = ctx.currentTime
  const notes = [523.25, 659.25, 783.99] // C5, E5, G5 - major chord

  notes.forEach((freq, i) => {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.connect(gain)
    gain.connect(destination)

    osc.frequency.setValueAtTime(freq, now + i * 0.08)
    osc.type = 'sine'

    gain.gain.setValueAtTime(0, now + i * 0.08)
    gain.gain.linearRampToValueAtTime(0.15, now + i * 0.08 + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.01, now + i * 0.08 + 0.4)

    osc.start(now + i * 0.08)
    osc.stop(now + i * 0.08 + 0.4)
  })
}

/**
 * Points awarded sound - coin/bell sound
 */
function generatePointsAwarded(ctx: AudioContext, destination: GainNode): void {
  const now = ctx.currentTime
  const duration = 0.3

  // Two oscillators for richer sound
  const osc1 = ctx.createOscillator()
  const osc2 = ctx.createOscillator()
  const gain = ctx.createGain()

  osc1.connect(gain)
  osc2.connect(gain)
  gain.connect(destination)

  osc1.frequency.setValueAtTime(1046.5, now) // C6
  osc2.frequency.setValueAtTime(1318.5, now) // E6
  osc1.type = 'triangle'
  osc2.type = 'triangle'

  createEnvelope(gain, now, 0.01, 0.05, 0.3, 0.2, 0.2)

  osc1.start(now)
  osc2.start(now)
  osc1.stop(now + duration)
  osc2.stop(now + duration)
}

/**
 * Round transition sound - whoosh/sweep
 */
function generateRoundTransition(ctx: AudioContext, destination: GainNode): void {
  const now = ctx.currentTime
  const duration = 0.4

  const osc = ctx.createOscillator()
  const gain = ctx.createGain()

  osc.connect(gain)
  gain.connect(destination)

  osc.frequency.setValueAtTime(800, now)
  osc.frequency.exponentialRampToValueAtTime(200, now + duration)
  osc.type = 'sawtooth'

  gain.gain.setValueAtTime(0.2, now)
  gain.gain.exponentialRampToValueAtTime(0.01, now + duration)

  osc.start(now)
  osc.stop(now + duration)
}

/**
 * Winner celebration sound - triumphant fanfare
 */
function generateWinnerCelebration(ctx: AudioContext, destination: GainNode): void {
  const now = ctx.currentTime
  const melody = [
    { freq: 523.25, time: 0, duration: 0.15 }, // C5
    { freq: 659.25, time: 0.15, duration: 0.15 }, // E5
    { freq: 783.99, time: 0.3, duration: 0.15 }, // G5
    { freq: 1046.5, time: 0.45, duration: 0.3 }, // C6
  ]

  melody.forEach(({ freq, time, duration }) => {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.connect(gain)
    gain.connect(destination)

    osc.frequency.setValueAtTime(freq, now + time)
    osc.type = 'triangle'

    gain.gain.setValueAtTime(0, now + time)
    gain.gain.linearRampToValueAtTime(0.2, now + time + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.01, now + time + duration)

    osc.start(now + time)
    osc.stop(now + time + duration)
  })
}

/**
 * Player join sound - friendly notification
 */
function generatePlayerJoin(ctx: AudioContext, destination: GainNode): void {
  const now = ctx.currentTime
  const duration = 0.25

  const osc1 = ctx.createOscillator()
  const osc2 = ctx.createOscillator()
  const gain = ctx.createGain()

  osc1.connect(gain)
  osc2.connect(gain)
  gain.connect(destination)

  osc1.frequency.setValueAtTime(587.33, now) // D5
  osc2.frequency.setValueAtTime(783.99, now) // G5
  osc1.type = 'sine'
  osc2.type = 'sine'

  gain.gain.setValueAtTime(0.15, now)
  gain.gain.exponentialRampToValueAtTime(0.01, now + duration)

  osc1.start(now)
  osc2.start(now)
  osc1.stop(now + duration)
  osc2.stop(now + duration)
}

// =============================================================================
// Sound Library
// =============================================================================

const soundLibrary: SoundConfig[] = [
  { name: 'button-click', generator: generateButtonClick },
  { name: 'timer-warning', generator: generateTimerWarning },
  { name: 'answer-submit', generator: generateAnswerSubmit },
  { name: 'correct-answer', generator: generateCorrectAnswer },
  { name: 'points-awarded', generator: generatePointsAwarded },
  { name: 'round-transition', generator: generateRoundTransition },
  { name: 'winner-celebration', generator: generateWinnerCelebration },
  { name: 'player-join', generator: generatePlayerJoin },
]
