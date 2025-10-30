/**
 * Seed Prompts Script
 *
 * This script populates the Firestore database with drawing prompts from prompts.json.
 *
 * Usage:
 *   npm run seed
 *
 * Make sure to set up your Firebase config in .env before running.
 */

import { initializeApp } from 'firebase/app'
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  writeBatch,
  getDoc,
} from 'firebase/firestore'
import { getAuth, signInAnonymously } from 'firebase/auth'
import * as dotenv from 'dotenv'
import { readFileSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

// Load environment variables
dotenv.config()

// Firebase configuration
const firebaseConfig = {
  apiKey: process.env.VITE_FIREBASE_API_KEY,
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN,
  databaseURL: process.env.VITE_FIREBASE_DATABASE_URL,
  projectId: process.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.VITE_FIREBASE_APP_ID,
}

// Initialize Firebase
const app = initializeApp(firebaseConfig)
const db = getFirestore(app)
const auth = getAuth(app)

// Interface for prompt data
interface PromptData {
  id: string
  text: string
  category: 'easy' | 'medium' | 'hard'
  tags: string[]
  estimatedDrawTime: number
  popularityScore: number
}

/**
 * Load prompts from JSON file
 */
function loadPrompts(): PromptData[] {
  try {
    const promptsPath = join(__dirname, '..', 'src', 'data', 'prompts.json')
    const fileContent = readFileSync(promptsPath, 'utf-8')
    const prompts = JSON.parse(fileContent)

    console.log(`✓ Loaded ${prompts.length} prompts from prompts.json`)
    return prompts
  } catch (error) {
    console.error('✗ Error loading prompts.json:', error)
    throw error
  }
}

/**
 * Check if a prompt already exists in Firestore
 */
async function promptExists(promptId: string): Promise<boolean> {
  const promptRef = doc(db, 'prompts', promptId)
  const promptSnap = await getDoc(promptRef)
  return promptSnap.exists()
}

/**
 * Seeds the prompts collection with data from prompts.json
 */
async function seedPrompts() {
  console.log('\n=== Starting Prompt Seeding ===\n')

  try {
    // Sign in anonymously first
    console.log('Authenticating with Firebase...')
    await signInAnonymously(auth)
    console.log('✓ Authenticated successfully\n')

    // Load prompts from JSON file
    const prompts = loadPrompts()

    // Statistics
    const stats = {
      total: prompts.length,
      easy: prompts.filter((p) => p.category === 'easy').length,
      medium: prompts.filter((p) => p.category === 'medium').length,
      hard: prompts.filter((p) => p.category === 'hard').length,
      added: 0,
      skipped: 0,
      errors: 0,
    }

    console.log('Prompt Distribution:')
    console.log(`  Easy: ${stats.easy} (${((stats.easy / stats.total) * 100).toFixed(1)}%)`)
    console.log(`  Medium: ${stats.medium} (${((stats.medium / stats.total) * 100).toFixed(1)}%)`)
    console.log(`  Hard: ${stats.hard} (${((stats.hard / stats.total) * 100).toFixed(1)}%)`)
    console.log(`  Total: ${stats.total}\n`)

    const promptsRef = collection(db, 'prompts')

    // Use batched writes for efficiency (max 500 per batch)
    const batchSize = 500
    let batch = writeBatch(db)
    let operationCount = 0

    console.log('Importing prompts...\n')

    for (let i = 0; i < prompts.length; i++) {
      const prompt = prompts[i]

      // Generate ID from prompt text for consistency
      const promptId = prompt.text
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')

      try {
        // Check if prompt already exists (skip duplicates)
        const exists = await promptExists(promptId)

        if (exists) {
          stats.skipped++
          if (stats.skipped % 10 === 0) {
            console.log(`  Skipped ${stats.skipped} existing prompts...`)
          }
          continue
        }

        const promptDoc = doc(promptsRef, promptId)

        // Add prompt with metadata
        batch.set(promptDoc, {
          text: prompt.text,
          category: prompt.category,
          tags: prompt.tags || [],
          estimatedDrawTime: prompt.estimatedDrawTime || 60,
          popularityScore: prompt.popularityScore || 0,
          createdAt: new Date(),
          updatedAt: new Date(),
        })

        operationCount++
        stats.added++

        // Show progress every 25 prompts
        if (stats.added % 25 === 0) {
          console.log(`  Added ${stats.added}/${stats.total} prompts...`)
        }

        // Commit batch if we reach the limit
        if (operationCount === batchSize) {
          await batch.commit()
          console.log(`  ✓ Committed batch of ${batchSize} prompts`)
          batch = writeBatch(db)
          operationCount = 0
        }
      } catch (error) {
        stats.errors++
        console.error(`  ✗ Error adding prompt "${prompt.text}":`, error)
      }
    }

    // Commit remaining operations
    if (operationCount > 0) {
      await batch.commit()
      console.log(`  ✓ Committed final batch of ${operationCount} prompts`)
    }

    // Print final summary
    console.log('\n=== Seeding Complete ===\n')
    console.log('Summary:')
    console.log(`  ✓ Added: ${stats.added} prompts`)
    console.log(`  ⊘ Skipped: ${stats.skipped} (already exist)`)
    console.log(`  ✗ Errors: ${stats.errors}`)
    console.log(`  Total Processed: ${stats.total}\n`)

    if (stats.errors > 0) {
      console.warn('⚠ Warning: Some prompts failed to import. Check errors above.\n')
    }

    if (stats.added === 0 && stats.skipped > 0) {
      console.log('ℹ All prompts already exist in the database. No new prompts added.\n')
    }
  } catch (error) {
    console.error('\n✗ Fatal error during seeding:', error)
    throw error
  }
}

// Run the seed function
seedPrompts()
  .then(() => {
    console.log('✓ Seeding process completed successfully!\n')
    process.exit(0)
  })
  .catch((error) => {
    console.error('\n✗ Seeding process failed:', error)
    process.exit(1)
  })
