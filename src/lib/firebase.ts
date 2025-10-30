/**
 * Firebase Configuration and Initialization
 *
 * This module initializes Firebase services for Drawma:
 * - Firestore: Game state, players, rounds
 * - Realtime Database: Live drawing strokes
 * - Authentication: Anonymous user authentication
 */

import { initializeApp, FirebaseApp } from 'firebase/app'
import { getFirestore, Firestore } from 'firebase/firestore'
import { getDatabase, Database } from 'firebase/database'
import { getAuth, Auth } from 'firebase/auth'

// Firebase configuration from environment variables
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

// Validate required configuration
const requiredFields = [
  'apiKey',
  'authDomain',
  'databaseURL',
  'projectId',
  'storageBucket',
  'messagingSenderId',
  'appId',
] as const

for (const field of requiredFields) {
  if (!firebaseConfig[field]) {
    throw new Error(
      `Missing Firebase configuration: VITE_FIREBASE_${field.replace(/[A-Z]/g, '_$&').toUpperCase()}`
    )
  }
}

// Initialize Firebase
let app: FirebaseApp
let db: Firestore
let realtimeDb: Database
let auth: Auth

try {
  app = initializeApp(firebaseConfig)
  db = getFirestore(app)
  realtimeDb = getDatabase(app)
  auth = getAuth(app)
} catch (error) {
  console.error('Failed to initialize Firebase:', error)
  throw error
}

// Export initialized instances
export { app, db, realtimeDb, auth }
export type { Firestore, Database, Auth }
