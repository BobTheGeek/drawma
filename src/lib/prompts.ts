/**
 * Drawing Prompts Library
 * Collection of drawing prompts for the game
 */

import type { Prompt } from '../types'

/**
 * Drawing prompts organized by difficulty
 * Easy: Simple, recognizable objects
 * Medium: More complex or abstract concepts
 * Hard: Difficult to draw or represent
 */

const easyPrompts: string[] = [
  'Cat',
  'Dog',
  'Tree',
  'House',
  'Car',
  'Sun',
  'Moon',
  'Star',
  'Apple',
  'Pizza',
  'Flower',
  'Book',
  'Chair',
  'Cup',
  'Hat',
  'Shoe',
  'Fish',
  'Bird',
  'Heart',
  'Rainbow',
  'Cloud',
  'Key',
  'Door',
  'Window',
  'Ball',
  'Balloon',
  'Cake',
  'Ice Cream',
  'Banana',
  'Carrot',
  'Glasses',
  'Watch',
  'Phone',
  'Pencil',
  'Scissors',
  'Umbrella',
  'Bicycle',
  'Boat',
  'Airplane',
  'Rocket',
  'Guitar',
  'Piano',
  'Drum',
  'Camera',
  'Television',
  'Computer',
  'Lamp',
  'Bed',
  'Table',
  'Sofa',
]

const mediumPrompts: string[] = [
  'Happiness',
  'Sadness',
  'Dancing',
  'Singing',
  'Running',
  'Swimming',
  'Flying',
  'Sleeping',
  'Cooking',
  'Reading',
  'Writing',
  'Painting',
  'Building',
  'Breaking',
  'Laughing',
  'Crying',
  'Thinking',
  'Dreaming',
  'Nightmare',
  'Party',
  'Birthday',
  'Wedding',
  'Vacation',
  'School',
  'Work',
  'Hospital',
  'Restaurant',
  'Library',
  'Museum',
  'Zoo',
  'Beach',
  'Mountain',
  'Forest',
  'Desert',
  'Ocean',
  'River',
  'Waterfall',
  'Volcano',
  'Earthquake',
  'Storm',
  'Lightning',
  'Tornado',
  'Snowman',
  'Castle',
  'Dragon',
  'Unicorn',
  'Mermaid',
  'Pirate',
  'Ninja',
  'Superhero',
]

const hardPrompts: string[] = [
  'Time',
  'Gravity',
  'Evolution',
  'Democracy',
  'Freedom',
  'Justice',
  'Peace',
  'War',
  'Love',
  'Hate',
  'Fear',
  'Courage',
  'Hope',
  'Despair',
  'Wisdom',
  'Ignorance',
  'Success',
  'Failure',
  'Beginning',
  'End',
  'Infinity',
  'Nothing',
  'Everything',
  'Paradox',
  'Irony',
  'Silence',
  'Chaos',
  'Order',
  'Balance',
  'Harmony',
  'Discord',
  'Energy',
  'Matter',
  'Space',
  'Dimension',
  'Reality',
  'Illusion',
  'Memory',
  'Imagination',
  'Consciousness',
  'Existence',
  'Identity',
  'Transformation',
  'Revolution',
  'Renaissance',
  'Enlightenment',
  'Philosophy',
  'Mathematics',
  'Poetry',
  'Symphony',
]

/**
 * Get random prompt by difficulty
 * @param category - Difficulty level
 * @returns Random prompt
 */
export function getRandomPrompt(category?: 'easy' | 'medium' | 'hard'): Prompt {
  let pool: string[]

  switch (category) {
    case 'easy':
      pool = easyPrompts
      break
    case 'medium':
      pool = mediumPrompts
      break
    case 'hard':
      pool = hardPrompts
      break
    default:
      // Random mix of all difficulties
      pool = [...easyPrompts, ...mediumPrompts, ...hardPrompts]
  }

  const text = pool[Math.floor(Math.random() * pool.length)]

  return {
    id: `prompt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    text,
    category: category || undefined,
  }
}

/**
 * Get random prompt excluding already used prompts
 * @param usedPrompts - Array of already used prompt texts
 * @param category - Optional difficulty filter
 * @returns Random unused prompt
 */
export function getUnusedPrompt(
  usedPrompts: string[],
  category?: 'easy' | 'medium' | 'hard'
): Prompt {
  let pool: string[]

  switch (category) {
    case 'easy':
      pool = easyPrompts
      break
    case 'medium':
      pool = mediumPrompts
      break
    case 'hard':
      pool = hardPrompts
      break
    default:
      pool = [...easyPrompts, ...mediumPrompts, ...hardPrompts]
  }

  // Filter out used prompts
  const available = pool.filter((p) => !usedPrompts.includes(p))

  // If all used, reset and use full pool
  const finalPool = available.length > 0 ? available : pool

  const text = finalPool[Math.floor(Math.random() * finalPool.length)]

  return {
    id: `prompt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    text,
    category: category || undefined,
  }
}

/**
 * Get multiple random prompts
 * @param count - Number of prompts to get
 * @param category - Optional difficulty filter
 * @returns Array of random prompts
 */
export function getRandomPrompts(
  count: number,
  category?: 'easy' | 'medium' | 'hard'
): Prompt[] {
  const prompts: Prompt[] = []

  let pool: string[]

  switch (category) {
    case 'easy':
      pool = easyPrompts
      break
    case 'medium':
      pool = mediumPrompts
      break
    case 'hard':
      pool = hardPrompts
      break
    default:
      pool = [...easyPrompts, ...mediumPrompts, ...hardPrompts]
  }

  const shuffled = [...pool].sort(() => Math.random() - 0.5)

  for (let i = 0; i < Math.min(count, shuffled.length); i++) {
    const text = shuffled[i]

    prompts.push({
      id: `prompt_${Date.now()}_${i}_${Math.random().toString(36).substr(2, 9)}`,
      text,
      category: category || undefined,
    })
  }

  return prompts
}

/**
 * Get total number of available prompts
 * @param category - Optional difficulty filter
 * @returns Count of prompts
 */
export function getPromptCount(category?: 'easy' | 'medium' | 'hard'): number {
  switch (category) {
    case 'easy':
      return easyPrompts.length
    case 'medium':
      return mediumPrompts.length
    case 'hard':
      return hardPrompts.length
    default:
      return easyPrompts.length + mediumPrompts.length + hardPrompts.length
  }
}
