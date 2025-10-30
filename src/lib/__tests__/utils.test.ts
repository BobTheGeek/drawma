/**
 * Utils Unit Tests
 * Tests for utility functions used throughout the application
 */

import { describe, it, expect } from 'vitest'
import { generateRoomCode, getRandomColor, formatTime, shuffleArray } from '../utils'

describe('generateRoomCode', () => {
  it('should return a 6-character string', () => {
    const code = generateRoomCode()
    expect(code).toHaveLength(6)
  })

  it('should return only uppercase alphanumeric characters', () => {
    const code = generateRoomCode()
    expect(code).toMatch(/^[A-Z0-9]+$/)
  })

  it('should not contain ambiguous characters (I, O, 0, 1)', () => {
    // Generate multiple codes to test randomness
    const codes = Array.from({ length: 100 }, () => generateRoomCode())

    codes.forEach(code => {
      expect(code).not.toContain('I')
      expect(code).not.toContain('O')
      expect(code).not.toContain('0')
      expect(code).not.toContain('1')
    })
  })

  it('should generate different codes on repeated calls', () => {
    const codes = new Set(Array.from({ length: 50 }, () => generateRoomCode()))

    // With 50 codes, we should have at least 45 unique ones (allowing for rare collisions)
    expect(codes.size).toBeGreaterThan(45)
  })

  it('should only use allowed characters', () => {
    const allowedChars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
    const code = generateRoomCode()

    for (const char of code) {
      expect(allowedChars).toContain(char)
    }
  })
})

describe('getRandomColor', () => {
  it('should return a valid hex color', () => {
    const color = getRandomColor()
    expect(color).toMatch(/^#[0-9A-F]{6}$/i)
  })

  it('should not return a color from the used colors list', () => {
    const usedColors = ['#FF6B6B', '#4ECDC4', '#FFE66D']
    const color = getRandomColor(usedColors)

    expect(usedColors).not.toContain(color)
  })

  it('should return a color even when all colors are used', () => {
    // Create a large array of used colors (more than available colors)
    const usedColors = Array(50).fill('#FF6B6B')
    const color = getRandomColor(usedColors)

    expect(color).toBeDefined()
    expect(color).toMatch(/^#[0-9A-F]{6}$/i)
  })

  it('should return different colors when called multiple times', () => {
    const colors = new Set(Array.from({ length: 10 }, () => getRandomColor()))

    // Should have at least 5 different colors out of 10 calls
    expect(colors.size).toBeGreaterThan(5)
  })

  it('should avoid multiple used colors correctly', () => {
    const usedColors = ['#FF6B6B', '#4ECDC4', '#FFE66D', '#A8E6CF', '#FF8B94']
    const colors = Array.from({ length: 20 }, () => getRandomColor(usedColors))

    colors.forEach(color => {
      expect(usedColors).not.toContain(color)
    })
  })
})

describe('formatTime', () => {
  it('should format seconds to MM:SS format', () => {
    expect(formatTime(90)).toBe('1:30')
    expect(formatTime(60)).toBe('1:00')
    expect(formatTime(45)).toBe('0:45')
    expect(formatTime(0)).toBe('0:00')
  })

  it('should pad single-digit seconds with zero', () => {
    expect(formatTime(5)).toBe('0:05')
    expect(formatTime(61)).toBe('1:01')
    expect(formatTime(125)).toBe('2:05')
  })

  it('should handle large time values', () => {
    expect(formatTime(600)).toBe('10:00')
    expect(formatTime(599)).toBe('9:59')
    expect(formatTime(3661)).toBe('61:01')
  })

  it('should handle edge cases', () => {
    expect(formatTime(0)).toBe('0:00')
    expect(formatTime(59)).toBe('0:59')
    expect(formatTime(60)).toBe('1:00')
    expect(formatTime(119)).toBe('1:59')
    expect(formatTime(120)).toBe('2:00')
  })

  it('should always show two digits for seconds', () => {
    const formatted = formatTime(65)
    const [, seconds] = formatted.split(':')
    expect(seconds).toHaveLength(2)
  })
})

describe('shuffleArray', () => {
  it('should return an array with the same length', () => {
    const array = [1, 2, 3, 4, 5]
    const shuffled = shuffleArray(array)

    expect(shuffled).toHaveLength(array.length)
  })

  it('should contain all original elements', () => {
    const array = [1, 2, 3, 4, 5]
    const shuffled = shuffleArray(array)

    array.forEach(item => {
      expect(shuffled).toContain(item)
    })
  })

  it('should not mutate the original array', () => {
    const array = [1, 2, 3, 4, 5]
    const original = [...array]
    shuffleArray(array)

    expect(array).toEqual(original)
  })

  it('should produce different orders on repeated calls', () => {
    const array = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
    const results = Array.from({ length: 10 }, () =>
      shuffleArray(array).join(',')
    )

    // Should have at least 8 different permutations out of 10
    const uniqueResults = new Set(results)
    expect(uniqueResults.size).toBeGreaterThan(7)
  })

  it('should handle single-element array', () => {
    const array = [1]
    const shuffled = shuffleArray(array)

    expect(shuffled).toEqual([1])
  })

  it('should handle empty array', () => {
    const array: number[] = []
    const shuffled = shuffleArray(array)

    expect(shuffled).toEqual([])
  })

  it('should work with different data types', () => {
    const stringArray = ['a', 'b', 'c', 'd']
    const shuffled = shuffleArray(stringArray)

    expect(shuffled).toHaveLength(4)
    stringArray.forEach(item => {
      expect(shuffled).toContain(item)
    })
  })

  it('should preserve duplicate values', () => {
    const array = [1, 2, 2, 3, 3, 3]
    const shuffled = shuffleArray(array)

    expect(shuffled.filter(x => x === 1)).toHaveLength(1)
    expect(shuffled.filter(x => x === 2)).toHaveLength(2)
    expect(shuffled.filter(x => x === 3)).toHaveLength(3)
  })
})
