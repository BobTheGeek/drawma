/**
 * Prompts Service - Drawing Prompt Management
 *
 * This service handles fetching and managing drawing prompts from Firestore.
 *
 * Collection structure:
 * /prompts/{promptId}: { id, text, category }
 */

import {
  collection,
  query,
  where,
  getDocs,
  doc,
  getDoc,
  orderBy,
} from 'firebase/firestore'
import { db } from '../lib/firebase'
import type { Prompt } from '../types'

/**
 * Gets a random prompt that hasn't been used in this game
 *
 * @param usedPrompts - Array of prompt IDs that have already been used
 * @param category - Optional category filter ('easy', 'medium', 'hard')
 * @returns Promise that resolves to a random unused prompt
 * @throws Error if no unused prompts are available
 */
export async function getRandomPrompt(
  usedPrompts: string[] = [],
  category?: 'easy' | 'medium' | 'hard'
): Promise<Prompt> {
  try {
    const promptsRef = collection(db, 'prompts')

    // Build query based on filters
    let promptQuery = query(promptsRef)

    // Filter by category if specified
    if (category) {
      promptQuery = query(promptsRef, where('category', '==', category))
    }

    // Get all prompts
    const querySnapshot = await getDocs(promptQuery)

    if (querySnapshot.empty) {
      throw new Error('No prompts available in database')
    }

    // Filter out used prompts
    const availablePrompts = querySnapshot.docs.filter(
      (doc) => !usedPrompts.includes(doc.id)
    )

    if (availablePrompts.length === 0) {
      throw new Error('No unused prompts available')
    }

    // Select a random prompt from available ones
    const randomIndex = Math.floor(Math.random() * availablePrompts.length)
    const selectedPrompt = availablePrompts[randomIndex]

    return {
      id: selectedPrompt.id,
      ...selectedPrompt.data(),
    } as Prompt
  } catch (error) {
    console.error('Error getting random prompt:', error)
    throw error
  }
}

/**
 * Gets a specific prompt by ID
 *
 * @param promptId - The prompt ID
 * @returns Promise that resolves to the prompt or null if not found
 */
export async function getPrompt(promptId: string): Promise<Prompt | null> {
  try {
    const promptRef = doc(db, 'prompts', promptId)
    const promptSnap = await getDoc(promptRef)

    if (!promptSnap.exists()) {
      return null
    }

    return {
      id: promptSnap.id,
      ...promptSnap.data(),
    } as Prompt
  } catch (error) {
    console.error('Error getting prompt:', error)
    return null
  }
}

/**
 * Gets multiple random prompts for batch operations
 *
 * @param count - Number of prompts to fetch
 * @param usedPrompts - Array of prompt IDs that have already been used
 * @param category - Optional category filter
 * @returns Promise that resolves to array of prompts
 */
export async function getRandomPrompts(
  count: number,
  usedPrompts: string[] = [],
  category?: 'easy' | 'medium' | 'hard'
): Promise<Prompt[]> {
  try {
    const promptsRef = collection(db, 'prompts')

    // Build query
    let promptQuery = query(promptsRef)

    if (category) {
      promptQuery = query(promptsRef, where('category', '==', category))
    }

    // Get all prompts
    const querySnapshot = await getDocs(promptQuery)

    if (querySnapshot.empty) {
      throw new Error('No prompts available in database')
    }

    // Filter out used prompts
    const availablePrompts = querySnapshot.docs.filter(
      (doc) => !usedPrompts.includes(doc.id)
    )

    if (availablePrompts.length < count) {
      throw new Error(
        `Not enough unused prompts available. Requested: ${count}, Available: ${availablePrompts.length}`
      )
    }

    // Shuffle and take the requested count
    const shuffled = availablePrompts.sort(() => Math.random() - 0.5)
    const selected = shuffled.slice(0, count)

    return selected.map(
      (doc) =>
        ({
          id: doc.id,
          ...doc.data(),
        }) as Prompt
    )
  } catch (error) {
    console.error('Error getting random prompts:', error)
    throw error
  }
}

/**
 * Gets all available prompts (useful for admin/debug)
 *
 * @param category - Optional category filter
 * @returns Promise that resolves to array of all prompts
 */
export async function getAllPrompts(
  category?: 'easy' | 'medium' | 'hard'
): Promise<Prompt[]> {
  try {
    const promptsRef = collection(db, 'prompts')

    let promptQuery = query(promptsRef, orderBy('text'))

    if (category) {
      promptQuery = query(
        promptsRef,
        where('category', '==', category),
        orderBy('text')
      )
    }

    const querySnapshot = await getDocs(promptQuery)

    return querySnapshot.docs.map(
      (doc) =>
        ({
          id: doc.id,
          ...doc.data(),
        }) as Prompt
    )
  } catch (error) {
    console.error('Error getting all prompts:', error)
    throw error
  }
}

/**
 * Gets the count of available prompts
 *
 * @param category - Optional category filter
 * @returns Promise that resolves to the count
 */
export async function getPromptCount(
  category?: 'easy' | 'medium' | 'hard'
): Promise<number> {
  try {
    const prompts = await getAllPrompts(category)
    return prompts.length
  } catch (error) {
    console.error('Error getting prompt count:', error)
    return 0
  }
}
