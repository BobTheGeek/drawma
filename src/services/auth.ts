/**
 * Authentication Service - Anonymous User Authentication
 *
 * This service handles Firebase Authentication for Drawma using
 * anonymous authentication to allow users to play without creating accounts.
 *
 * Features:
 * - Anonymous sign-in
 * - Auth state monitoring
 * - User session persistence
 */

import {
  signInAnonymously as firebaseSignInAnonymously,
  onAuthStateChanged as firebaseOnAuthStateChanged,
  User,
  Unsubscribe,
} from 'firebase/auth'
import { auth } from '../lib/firebase'

/**
 * Signs in the user anonymously
 *
 * This creates a temporary Firebase user account that persists across
 * page refreshes but is deleted if the user clears their browser data.
 *
 * @returns Promise that resolves to the authenticated user
 * @throws Error if sign-in fails
 */
export async function signInAnonymously(): Promise<User> {
  try {
    const userCredential = await firebaseSignInAnonymously(auth)
    return userCredential.user
  } catch (error) {
    console.error('Anonymous sign-in failed:', error)
    throw new Error(
      `Failed to sign in anonymously: ${error instanceof Error ? error.message : 'Unknown error'}`
    )
  }
}

/**
 * Gets the currently authenticated user
 *
 * @returns Current user or null if not authenticated
 */
export function getCurrentUser(): User | null {
  return auth.currentUser
}

/**
 * Subscribes to authentication state changes
 *
 * The callback will be called immediately with the current auth state,
 * and then again whenever the auth state changes.
 *
 * @param callback - Function to call when auth state changes
 * @returns Unsubscribe function to stop listening to changes
 */
export function onAuthStateChanged(
  callback: (user: User | null) => void
): Unsubscribe {
  return firebaseOnAuthStateChanged(auth, callback, (error) => {
    console.error('Auth state change error:', error)
    callback(null)
  })
}

/**
 * Gets or creates an authenticated user
 *
 * This is a convenience function that checks if a user is already
 * signed in, and if not, signs them in anonymously.
 *
 * @returns Promise that resolves to the authenticated user
 */
export async function ensureAuthenticated(): Promise<User> {
  const currentUser = getCurrentUser()

  if (currentUser) {
    return currentUser
  }

  return await signInAnonymously()
}

/**
 * Gets the current user's ID
 *
 * @returns User ID or null if not authenticated
 */
export function getUserId(): string | null {
  return auth.currentUser?.uid ?? null
}

/**
 * Checks if the user is currently authenticated
 *
 * @returns True if user is authenticated, false otherwise
 */
export function isAuthenticated(): boolean {
  return auth.currentUser !== null
}
