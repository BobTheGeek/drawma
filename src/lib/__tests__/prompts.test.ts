/**
 * Prompts Unit Tests
 * Tests for prompt selection and management functions
 */

import { describe, it, expect } from 'vitest'
import {
  getRandomPrompt,
  getUnusedPrompt,
  getRandomPrompts,
  getPromptCount,
} from '../prompts'

describe('getRandomPrompt', () => {
  it('should return a prompt object with required fields', () => {
    const prompt = getRandomPrompt()

    expect(prompt).toHaveProperty('id')
    expect(prompt).toHaveProperty('text')
    expect(prompt.id).toBeTruthy()
    expect(prompt.text).toBeTruthy()
  })

  it('should return prompt of specified easy difficulty', () => {
    const prompt = getRandomPrompt('easy')

    expect(prompt.category).toBe('easy')
    expect(prompt.text).toBeTruthy()
  })

  it('should return prompt of specified medium difficulty', () => {
    const prompt = getRandomPrompt('medium')

    expect(prompt.category).toBe('medium')
    expect(prompt.text).toBeTruthy()
  })

  it('should return prompt of specified hard difficulty', () => {
    const prompt = getRandomPrompt('hard')

    expect(prompt.category).toBe('hard')
    expect(prompt.text).toBeTruthy()
  })

  it('should return different prompts on multiple calls', () => {
    const prompts = Array.from({ length: 10 }, () => getRandomPrompt())
    const uniqueTexts = new Set(prompts.map(p => p.text))

    // Should have at least 7 unique prompts out of 10
    expect(uniqueTexts.size).toBeGreaterThan(6)
  })

  it('should generate unique IDs for each prompt', () => {
    const prompts = Array.from({ length: 10 }, () => getRandomPrompt())
    const ids = prompts.map(p => p.id)
    const uniqueIds = new Set(ids)

    expect(uniqueIds.size).toBe(10)
  })
})

describe('getUnusedPrompt', () => {
  it('should not return prompts from the used list', () => {
    const usedPrompts = ['Cat', 'Dog', 'Tree']
    const prompt = getUnusedPrompt(usedPrompts)

    expect(usedPrompts).not.toContain(prompt.text)
  })

  it('should return a prompt even when used list is empty', () => {
    const prompt = getUnusedPrompt([])

    expect(prompt).toHaveProperty('id')
    expect(prompt).toHaveProperty('text')
  })

  it('should respect difficulty filter while excluding used prompts', () => {
    const usedPrompts = ['Cat', 'Dog', 'Tree']
    const prompt = getUnusedPrompt(usedPrompts, 'easy')

    expect(prompt.category).toBe('easy')
    expect(usedPrompts).not.toContain(prompt.text)
  })

  it('should return a prompt when all prompts are used (reset behavior)', () => {
    // Create a large list of used prompts (more than available)
    const usedPrompts = Array.from({ length: 300 }, (_, i) => `Prompt${i}`)
    const prompt = getUnusedPrompt(usedPrompts)

    // Should still return a valid prompt
    expect(prompt).toHaveProperty('id')
    expect(prompt).toHaveProperty('text')
  })

  it('should return different unused prompts on repeated calls', () => {
    const usedPrompts = ['Cat', 'Dog']
    const prompts = Array.from({ length: 10 }, () =>
      getUnusedPrompt(usedPrompts)
    )
    const uniqueTexts = new Set(prompts.map(p => p.text))

    // Should have multiple different unused prompts
    expect(uniqueTexts.size).toBeGreaterThan(5)
  })

  it('should handle difficulty-specific used prompts', () => {
    const usedPrompts = ['Cat', 'Dog', 'Tree', 'House', 'Car']
    const easyPrompt = getUnusedPrompt(usedPrompts, 'easy')
    const mediumPrompt = getUnusedPrompt(usedPrompts, 'medium')

    expect(easyPrompt.category).toBe('easy')
    expect(mediumPrompt.category).toBe('medium')
    expect(usedPrompts).not.toContain(easyPrompt.text)
    expect(usedPrompts).not.toContain(mediumPrompt.text)
  })
})

describe('getRandomPrompts', () => {
  it('should return the requested number of prompts', () => {
    const prompts = getRandomPrompts(5)

    expect(prompts).toHaveLength(5)
  })

  it('should return all prompts with unique IDs', () => {
    const prompts = getRandomPrompts(10)
    const ids = prompts.map(p => p.id)
    const uniqueIds = new Set(ids)

    expect(uniqueIds.size).toBe(10)
  })

  it('should return prompts of specified difficulty', () => {
    const prompts = getRandomPrompts(5, 'easy')

    prompts.forEach(prompt => {
      expect(prompt.category).toBe('easy')
    })
  })

  it('should return different prompts (no duplicates)', () => {
    const prompts = getRandomPrompts(10)
    const texts = prompts.map(p => p.text)
    const uniqueTexts = new Set(texts)

    // All should be unique
    expect(uniqueTexts.size).toBe(10)
  })

  it('should handle requesting more prompts than available', () => {
    const prompts = getRandomPrompts(1000)

    // Should return all available prompts without error
    expect(prompts.length).toBeGreaterThan(0)
    expect(prompts.length).toBeLessThan(1000)
  })

  it('should handle zero count', () => {
    const prompts = getRandomPrompts(0)

    expect(prompts).toHaveLength(0)
  })

  it('should return single prompt when count is 1', () => {
    const prompts = getRandomPrompts(1)

    expect(prompts).toHaveLength(1)
    expect(prompts[0]).toHaveProperty('id')
    expect(prompts[0]).toHaveProperty('text')
  })
})

describe('getPromptCount', () => {
  it('should return total count when no category specified', () => {
    const count = getPromptCount()

    // We have 50 easy + 50 medium + 50 hard = 150 prompts
    expect(count).toBeGreaterThan(100)
  })

  it('should return count for easy category', () => {
    const count = getPromptCount('easy')

    expect(count).toBeGreaterThan(0)
    expect(count).toBeLessThan(getPromptCount())
  })

  it('should return count for medium category', () => {
    const count = getPromptCount('medium')

    expect(count).toBeGreaterThan(0)
    expect(count).toBeLessThan(getPromptCount())
  })

  it('should return count for hard category', () => {
    const count = getPromptCount('hard')

    expect(count).toBeGreaterThan(0)
    expect(count).toBeLessThan(getPromptCount())
  })

  it('should have total equal to sum of categories', () => {
    const total = getPromptCount()
    const easy = getPromptCount('easy')
    const medium = getPromptCount('medium')
    const hard = getPromptCount('hard')

    expect(total).toBe(easy + medium + hard)
  })

  it('should return consistent counts', () => {
    const count1 = getPromptCount('easy')
    const count2 = getPromptCount('easy')

    expect(count1).toBe(count2)
  })
})
