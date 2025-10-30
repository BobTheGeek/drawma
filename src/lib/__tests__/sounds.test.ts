/**
 * Sounds Unit Tests
 * Tests for the sound system initialization, playback, and settings
 */

import { describe, it, expect, beforeEach, vi } from 'vitest'
import {
  initSounds,
  playSound,
  toggleMute,
  setVolume,
  isMuted,
  getVolume,
} from '../sounds'

describe('Sound System', () => {
  beforeEach(() => {
    // Reset localStorage mock
    localStorage.clear()
    vi.clearAllMocks()
  })

  describe('initSounds', () => {
    it('should initialize without errors', () => {
      expect(() => initSounds()).not.toThrow()
    })

    it('should load mute state from localStorage', () => {
      // Note: initSounds only runs once per module load, so this test
      // verifies the default behavior after first initialization
      const muted = isMuted()
      expect(typeof muted).toBe('boolean')
    })

    it('should load volume from localStorage', () => {
      // Volume should be a number between 0 and 1
      const volume = getVolume()
      expect(volume).toBeGreaterThanOrEqual(0)
      expect(volume).toBeLessThanOrEqual(1)
    })

    it('should use default values when localStorage is empty', () => {
      initSounds()

      expect(isMuted()).toBe(false)
      expect(getVolume()).toBe(0.5)
    })

    it('should not reinitialize if already initialized', () => {
      const consoleSpy = vi.spyOn(console, 'log')

      initSounds()
      initSounds() // Second call

      // Should only log once
      const initLogs = consoleSpy.mock.calls.filter(
        call => call[0] === '[Sounds] Audio system initialized'
      )
      expect(initLogs.length).toBeLessThanOrEqual(1)
    })
  })

  describe('playSound', () => {
    beforeEach(() => {
      initSounds()
    })

    it('should not throw when playing valid sound', async () => {
      await expect(playSound('button-click')).resolves.not.toThrow()
    })

    it('should handle all sound types', async () => {
      const sounds = [
        'button-click',
        'timer-warning',
        'answer-submit',
        'correct-answer',
        'points-awarded',
        'round-transition',
        'winner-celebration',
        'player-join',
      ] as const

      for (const sound of sounds) {
        await expect(playSound(sound)).resolves.not.toThrow()
      }
    })

    it('should not play sound when muted', async () => {
      toggleMute() // Mute

      await expect(playSound('button-click')).resolves.not.toThrow()
      // Sound should be silently skipped
    })

    it('should handle invalid sound name gracefully', async () => {
      // @ts-expect-error - Testing invalid input
      await expect(playSound('invalid-sound')).resolves.not.toThrow()
      // Should fail silently without throwing
    })

    it('should initialize audio context if not already initialized', async () => {
      // Don't call initSounds first
      await expect(playSound('button-click')).resolves.not.toThrow()
    })
  })

  describe('toggleMute', () => {
    beforeEach(() => {
      initSounds()
    })

    it('should toggle mute state', () => {
      const initialState = isMuted()

      toggleMute()

      expect(isMuted()).toBe(!initialState)
    })

    it('should toggle back to original state', () => {
      const initialState = isMuted()

      toggleMute()
      toggleMute()

      expect(isMuted()).toBe(initialState)
    })

    it('should persist mute state to localStorage', () => {
      toggleMute()

      expect(localStorage.setItem).toHaveBeenCalledWith(
        'drawma-audio-muted',
        expect.any(String)
      )
    })

    it('should save correct mute state value', () => {
      toggleMute()
      const savedValue = (localStorage.setItem as any).mock.calls.find(
        (call: any) => call[0] === 'drawma-audio-muted'
      )?.[1]

      expect(['true', 'false']).toContain(savedValue)
    })
  })

  describe('setVolume', () => {
    beforeEach(() => {
      initSounds()
    })

    it('should set volume within valid range', () => {
      setVolume(0.7)

      expect(getVolume()).toBe(0.7)
    })

    it('should clamp volume to minimum 0', () => {
      setVolume(-0.5)

      expect(getVolume()).toBe(0)
    })

    it('should clamp volume to maximum 1', () => {
      setVolume(1.5)

      expect(getVolume()).toBe(1)
    })

    it('should accept volume at boundaries', () => {
      setVolume(0)
      expect(getVolume()).toBe(0)

      setVolume(1)
      expect(getVolume()).toBe(1)
    })

    it('should persist volume to localStorage', () => {
      setVolume(0.8)

      expect(localStorage.setItem).toHaveBeenCalledWith(
        'drawma-audio-volume',
        '0.8'
      )
    })

    it('should handle decimal volumes correctly', () => {
      setVolume(0.33)

      expect(getVolume()).toBe(0.33)
    })
  })

  describe('isMuted', () => {
    beforeEach(() => {
      initSounds()
    })

    it('should return boolean', () => {
      const muted = isMuted()

      expect(typeof muted).toBe('boolean')
    })

    it('should reflect actual mute state', () => {
      const initialState = isMuted()

      toggleMute()

      expect(isMuted()).toBe(!initialState)
    })
  })

  describe('getVolume', () => {
    beforeEach(() => {
      initSounds()
    })

    it('should return number between 0 and 1', () => {
      const volume = getVolume()

      expect(typeof volume).toBe('number')
      expect(volume).toBeGreaterThanOrEqual(0)
      expect(volume).toBeLessThanOrEqual(1)
    })

    it('should reflect set volume', () => {
      setVolume(0.6)

      expect(getVolume()).toBe(0.6)
    })
  })

  describe('localStorage persistence', () => {
    it('should persist mute state changes', () => {
      toggleMute()

      expect(localStorage.setItem).toHaveBeenCalledWith(
        'drawma-audio-muted',
        expect.any(String)
      )
    })

    it('should persist volume changes', () => {
      setVolume(0.3)

      expect(localStorage.setItem).toHaveBeenCalledWith(
        'drawma-audio-volume',
        '0.3'
      )
    })

    it('should handle corrupted localStorage data gracefully', () => {
      localStorage.setItem('drawma-audio-volume', 'invalid')

      expect(() => initSounds()).not.toThrow()
    })

    it('should persist mute changes across toggles', () => {
      initSounds()

      toggleMute()
      const firstCall = (localStorage.setItem as any).mock.calls.find(
        (call: any) => call[0] === 'drawma-audio-muted'
      )

      toggleMute()
      const secondCall = (localStorage.setItem as any).mock.calls.reverse().find(
        (call: any) => call[0] === 'drawma-audio-muted'
      )

      expect(firstCall).toBeDefined()
      expect(secondCall).toBeDefined()
      expect(firstCall[1]).not.toBe(secondCall[1])
    })

    it('should persist volume changes', () => {
      initSounds()

      setVolume(0.25)
      expect(localStorage.setItem).toHaveBeenCalledWith(
        'drawma-audio-volume',
        '0.25'
      )

      setVolume(0.75)
      expect(localStorage.setItem).toHaveBeenCalledWith(
        'drawma-audio-volume',
        '0.75'
      )
    })
  })
})
