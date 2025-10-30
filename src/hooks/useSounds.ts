/**
 * React hook for playing sounds in components
 *
 * Automatically initializes the sound system on first use and provides
 * a simple interface for playing sound effects throughout the app.
 *
 * Usage:
 * ```tsx
 * const { playSound, isMuted, toggleMute } = useSounds()
 *
 * <button onClick={() => playSound('button-click')}>
 *   Click me
 * </button>
 * ```
 */

import { useEffect, useState, useCallback } from 'react'
import {
  initSounds,
  playSound as playSoundLib,
  toggleMute as toggleMuteLib,
  isMuted as isMutedLib,
  setVolume as setVolumeLib,
  getVolume as getVolumeLib,
} from '@/lib/sounds'

type SoundName =
  | 'timer-warning'
  | 'answer-submit'
  | 'correct-answer'
  | 'points-awarded'
  | 'round-transition'
  | 'winner-celebration'
  | 'button-click'
  | 'player-join'

export interface UseSoundsReturn {
  /** Play a sound effect by name */
  playSound: (soundName: SoundName) => Promise<void>
  /** Toggle mute on/off */
  toggleMute: () => void
  /** Check if sound is currently muted */
  isMuted: boolean
  /** Set volume level (0-1) */
  setVolume: (volume: number) => void
  /** Get current volume level (0-1) */
  volume: number
}

/**
 * Hook for playing sounds in React components
 */
export function useSounds(): UseSoundsReturn {
  const [isMuted, setIsMuted] = useState(isMutedLib())
  const [volume, setVolumeState] = useState(getVolumeLib())

  // Initialize sound system on mount
  useEffect(() => {
    initSounds()
  }, [])

  // Play sound wrapper
  const playSound = useCallback(async (soundName: SoundName): Promise<void> => {
    await playSoundLib(soundName)
  }, [])

  // Toggle mute wrapper
  const toggleMute = useCallback(() => {
    toggleMuteLib()
    setIsMuted(isMutedLib())
  }, [])

  // Set volume wrapper
  const setVolume = useCallback((newVolume: number) => {
    setVolumeLib(newVolume)
    setVolumeState(newVolume)
  }, [])

  return {
    playSound,
    toggleMute,
    isMuted,
    setVolume,
    volume,
  }
}
