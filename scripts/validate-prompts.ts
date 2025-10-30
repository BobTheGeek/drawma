/**
 * Validate Prompts Script
 *
 * This script validates the prompts.json file to ensure all prompts
 * meet quality standards and formatting requirements.
 *
 * Usage:
 *   npm run validate-prompts
 */

import { readFileSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

interface PromptData {
  id: string
  text: string
  category: 'easy' | 'medium' | 'hard'
  tags: string[]
  estimatedDrawTime: number
  popularityScore: number
}

// Validation rules
const VALID_CATEGORIES = ['easy', 'medium', 'hard']
const VALID_TAGS = [
  // Subject tags
  'animal',
  'person',
  'object',
  'food',
  'nature',
  'building',
  'vehicle',
  'creature',
  'plant',
  'insect',
  // Theme tags
  'mythical',
  'sci-fi',
  'fantasy',
  'modern',
  'historical',
  // Quality tags
  'funny',
  'irony',
  'creative',
  'abstract',
  'combination',
  // Activity tags
  'activity',
  'sport',
  'occupation',
  'scenario',
  'emotion',
  // Specific tags
  'common',
  'pet',
  'celestial',
  'shape',
  'symbol',
  'fruit',
  'dessert',
  'drink',
  'face',
  'body',
  'clothing',
  'tool',
  'toy',
  'furniture',
  'time',
  'weather',
  'technology',
  'ocean',
  'winter',
  'seasonal',
  'award',
  'royalty',
  'adventure',
  'landscape',
  'water',
  'aircraft',
  'space',
  'science',
  'pirate',
  'music',
  'cool',
  'game',
  'sensory',
  'concept',
  'political',
  'environment',
  'social',
  'economy',
  'philosophy',
  'psychology',
  'narrative',
  'pattern',
  'meta',
  'event',
  'weapon',
  'camping',
  'character',
  'prehistoric',
  'bird',
  'vegetable',
  'structure',
  'media',
  'motion',
  'visual',
]

const MIN_DRAW_TIME = 20
const MAX_DRAW_TIME = 100
const MIN_TAGS = 2
const MAX_TAGS = 6
const MAX_TEXT_LENGTH = 50

interface ValidationResult {
  valid: boolean
  errors: string[]
  warnings: string[]
}

interface ValidationStats {
  total: number
  valid: number
  errors: number
  warnings: number
  byCategory: {
    easy: number
    medium: number
    hard: number
  }
}

/**
 * Load prompts from JSON file
 */
function loadPrompts(): PromptData[] {
  const promptsPath = join(__dirname, '..', 'src', 'data', 'prompts.json')
  const fileContent = readFileSync(promptsPath, 'utf-8')
  return JSON.parse(fileContent)
}

/**
 * Validate a single prompt
 */
function validatePrompt(prompt: PromptData, index: number): ValidationResult {
  const errors: string[] = []
  const warnings: string[] = []

  // Check required fields
  if (!prompt.id) {
    errors.push(`Missing id field`)
  }
  if (!prompt.text) {
    errors.push(`Missing text field`)
  }
  if (!prompt.category) {
    errors.push(`Missing category field`)
  }
  if (!prompt.tags) {
    warnings.push(`Missing tags field`)
  }

  // Validate ID format
  if (prompt.id && !prompt.id.match(/^prompt-\d{3}$/)) {
    errors.push(`Invalid ID format: "${prompt.id}" (should be prompt-XXX)`)
  }

  // Check ID sequence
  const expectedId = `prompt-${String(index + 1).padStart(3, '0')}`
  if (prompt.id !== expectedId) {
    warnings.push(`ID mismatch: expected "${expectedId}", got "${prompt.id}"`)
  }

  // Validate text
  if (prompt.text) {
    if (prompt.text.length > MAX_TEXT_LENGTH) {
      errors.push(`Text too long: ${prompt.text.length} chars (max ${MAX_TEXT_LENGTH})`)
    }
    if (prompt.text.trim() !== prompt.text) {
      errors.push(`Text has leading/trailing whitespace`)
    }
    if (prompt.text.length === 0) {
      errors.push(`Text is empty`)
    }
  }

  // Validate category
  if (prompt.category && !VALID_CATEGORIES.includes(prompt.category)) {
    errors.push(`Invalid category: "${prompt.category}"`)
  }

  // Validate tags
  if (prompt.tags) {
    if (!Array.isArray(prompt.tags)) {
      errors.push(`Tags must be an array`)
    } else {
      if (prompt.tags.length < MIN_TAGS) {
        warnings.push(`Too few tags: ${prompt.tags.length} (recommended ${MIN_TAGS}+)`)
      }
      if (prompt.tags.length > MAX_TAGS) {
        warnings.push(`Too many tags: ${prompt.tags.length} (recommended max ${MAX_TAGS})`)
      }

      // Check for invalid tags
      const invalidTags = prompt.tags.filter((tag) => !VALID_TAGS.includes(tag))
      if (invalidTags.length > 0) {
        warnings.push(`Unknown tags: ${invalidTags.join(', ')}`)
      }

      // Check for duplicates
      const uniqueTags = new Set(prompt.tags)
      if (uniqueTags.size < prompt.tags.length) {
        errors.push(`Duplicate tags found`)
      }
    }
  }

  // Validate draw time
  if (prompt.estimatedDrawTime) {
    if (prompt.estimatedDrawTime < MIN_DRAW_TIME) {
      warnings.push(
        `Draw time too short: ${prompt.estimatedDrawTime}s (min ${MIN_DRAW_TIME}s)`
      )
    }
    if (prompt.estimatedDrawTime > MAX_DRAW_TIME) {
      warnings.push(
        `Draw time too long: ${prompt.estimatedDrawTime}s (max ${MAX_DRAW_TIME}s)`
      )
    }

    // Check if draw time matches difficulty
    if (prompt.category === 'easy' && prompt.estimatedDrawTime > 50) {
      warnings.push(
        `Easy prompt should have draw time ≤50s (got ${prompt.estimatedDrawTime}s)`
      )
    }
    if (prompt.category === 'medium' && (prompt.estimatedDrawTime < 50 || prompt.estimatedDrawTime > 80)) {
      warnings.push(
        `Medium prompt should have draw time 50-80s (got ${prompt.estimatedDrawTime}s)`
      )
    }
    if (prompt.category === 'hard' && prompt.estimatedDrawTime < 80) {
      warnings.push(
        `Hard prompt should have draw time ≥80s (got ${prompt.estimatedDrawTime}s)`
      )
    }
  }

  // Validate popularity score
  if (prompt.popularityScore !== undefined && prompt.popularityScore !== 0) {
    warnings.push(`Popularity score should start at 0 (got ${prompt.popularityScore})`)
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  }
}

/**
 * Check for duplicate prompt texts
 */
function findDuplicates(prompts: PromptData[]): Map<string, number[]> {
  const textMap = new Map<string, number[]>()

  prompts.forEach((prompt, index) => {
    const normalizedText = prompt.text.toLowerCase().trim()
    const indices = textMap.get(normalizedText) || []
    indices.push(index + 1)
    textMap.set(normalizedText, indices)
  })

  const duplicates = new Map<string, number[]>()
  textMap.forEach((indices, text) => {
    if (indices.length > 1) {
      duplicates.set(text, indices)
    }
  })

  return duplicates
}

/**
 * Main validation function
 */
function validatePrompts() {
  console.log('\n=== Validating Prompts ===\n')

  try {
    const prompts = loadPrompts()
    console.log(`Loaded ${prompts.length} prompts\n`)

    const stats: ValidationStats = {
      total: prompts.length,
      valid: 0,
      errors: 0,
      warnings: 0,
      byCategory: {
        easy: 0,
        medium: 0,
        hard: 0,
      },
    }

    const issues: Array<{ index: number; prompt: PromptData; result: ValidationResult }> = []

    // Validate each prompt
    prompts.forEach((prompt, index) => {
      const result = validatePrompt(prompt, index)

      // Count by category
      if (prompt.category && VALID_CATEGORIES.includes(prompt.category)) {
        stats.byCategory[prompt.category]++
      }

      if (result.valid && result.warnings.length === 0) {
        stats.valid++
      } else {
        issues.push({ index, prompt, result })
        if (result.errors.length > 0) {
          stats.errors++
        }
        if (result.warnings.length > 0) {
          stats.warnings++
        }
      }
    })

    // Check for duplicates
    const duplicates = findDuplicates(prompts)

    // Print issues
    if (issues.length > 0 || duplicates.size > 0) {
      console.log('Issues Found:\n')

      issues.forEach(({ index, prompt, result }) => {
        console.log(`Prompt #${index + 1}: "${prompt.text}" (${prompt.id})`)
        result.errors.forEach((error) => {
          console.log(`  ✗ ERROR: ${error}`)
        })
        result.warnings.forEach((warning) => {
          console.log(`  ⚠ WARNING: ${warning}`)
        })
        console.log()
      })

      if (duplicates.size > 0) {
        console.log('Duplicate Prompts:\n')
        duplicates.forEach((indices, text) => {
          console.log(`  "${text}" appears ${indices.length} times at indices: ${indices.join(', ')}`)
        })
        console.log()
      }
    }

    // Print statistics
    console.log('=== Statistics ===\n')
    console.log(`Total Prompts: ${stats.total}`)
    console.log(`Valid: ${stats.valid} (${((stats.valid / stats.total) * 100).toFixed(1)}%)`)
    console.log(`With Errors: ${stats.errors}`)
    console.log(`With Warnings: ${stats.warnings}`)
    console.log()

    console.log('Distribution by Category:')
    console.log(`  Easy: ${stats.byCategory.easy} (${((stats.byCategory.easy / stats.total) * 100).toFixed(1)}%)`)
    console.log(`  Medium: ${stats.byCategory.medium} (${((stats.byCategory.medium / stats.total) * 100).toFixed(1)}%)`)
    console.log(`  Hard: ${stats.byCategory.hard} (${((stats.byCategory.hard / stats.total) * 100).toFixed(1)}%)`)
    console.log()

    // Check distribution balance
    const easyPercent = (stats.byCategory.easy / stats.total) * 100
    const mediumPercent = (stats.byCategory.medium / stats.total) * 100
    const hardPercent = (stats.byCategory.hard / stats.total) * 100

    console.log('Distribution Analysis:')
    if (easyPercent < 20 || easyPercent > 30) {
      console.log(`  ⚠ Easy prompts: ${easyPercent.toFixed(1)}% (recommended 20-30%)`)
    }
    if (mediumPercent < 45 || mediumPercent > 55) {
      console.log(`  ⚠ Medium prompts: ${mediumPercent.toFixed(1)}% (recommended 45-55%)`)
    }
    if (hardPercent < 20 || hardPercent > 30) {
      console.log(`  ⚠ Hard prompts: ${hardPercent.toFixed(1)}% (recommended 20-30%)`)
    }

    if (
      easyPercent >= 20 &&
      easyPercent <= 30 &&
      mediumPercent >= 45 &&
      mediumPercent <= 55 &&
      hardPercent >= 20 &&
      hardPercent <= 30
    ) {
      console.log('  ✓ Distribution is well balanced!')
    }
    console.log()

    // Final verdict
    if (stats.errors === 0 && duplicates.size === 0) {
      console.log('✓ All prompts are valid!\n')
      if (stats.warnings > 0) {
        console.log(`⚠ ${stats.warnings} prompts have warnings (non-critical)\n`)
      }
      process.exit(0)
    } else {
      console.log(`✗ Validation failed: ${stats.errors} prompts with errors, ${duplicates.size} duplicates\n`)
      process.exit(1)
    }
  } catch (error) {
    console.error('✗ Fatal error during validation:', error)
    process.exit(1)
  }
}

// Run validation
validatePrompts()
