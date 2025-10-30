/**
 * Animation Utilities for Drawma
 *
 * Reusable Framer Motion animation variants, transitions, and spring configurations.
 * These utilities provide consistent, performant animations across the application.
 *
 * All animations are designed to:
 * - Be GPU-accelerated (use transform and opacity)
 * - Feel playful and bouncy (spring physics)
 * - Never block interaction
 * - Respect prefers-reduced-motion
 */

import type { Transition, Variants } from 'framer-motion'

// =============================================================================
// Spring Configurations
// =============================================================================

/**
 * Bouncy spring - playful, energetic
 * Good for: buttons, cards, interactive elements
 */
export const bouncySpring: Transition = {
  type: 'spring',
  stiffness: 400,
  damping: 17,
}

/**
 * Smooth spring - gentle, elegant
 * Good for: page transitions, modals, overlays
 */
export const smoothSpring: Transition = {
  type: 'spring',
  stiffness: 260,
  damping: 20,
}

/**
 * Snappy spring - quick, responsive
 * Good for: toggles, switches, small UI elements
 */
export const snappySpring: Transition = {
  type: 'spring',
  stiffness: 500,
  damping: 30,
}

/**
 * Gentle spring - soft, subtle
 * Good for: background elements, decorative animations
 */
export const gentleSpring: Transition = {
  type: 'spring',
  stiffness: 120,
  damping: 14,
}

// =============================================================================
// Page Transitions
// =============================================================================

/**
 * Fade in from below, fade out to above
 * Good for: page transitions, modal entrance/exit
 */
export const pageTransition: Variants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 },
}

/**
 * Fade in/out without movement
 * Good for: overlays, backdrops, simple content swaps
 */
export const fadeIn: Variants = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
}

/**
 * Slide in from right, slide out to left
 * Good for: navigation, carousel items, sequential content
 */
export const slideIn: Variants = {
  initial: { x: 100, opacity: 0 },
  animate: { x: 0, opacity: 1 },
  exit: { x: -100, opacity: 0 },
}

/**
 * Scale up from center with fade
 * Good for: modals, popups, emphasis
 */
export const scaleIn: Variants = {
  initial: { scale: 0.9, opacity: 0 },
  animate: { scale: 1, opacity: 1 },
  exit: { scale: 0.9, opacity: 0 },
}

/**
 * Bounce in from below
 * Good for: success messages, celebrations, notifications
 */
export const bounceIn: Variants = {
  initial: { y: 50, opacity: 0, scale: 0.8 },
  animate: {
    y: 0,
    opacity: 1,
    scale: 1,
    transition: bouncySpring,
  },
  exit: { y: -50, opacity: 0, scale: 0.8 },
}

// =============================================================================
// Stagger Animations
// =============================================================================

/**
 * Stagger children with delay
 * Good for: lists, grids, sequential reveals
 */
export const staggerChildren: Variants = {
  animate: {
    transition: {
      staggerChildren: 0.1,
    },
  },
}

/**
 * Fast stagger for many items
 * Good for: large lists, grid items
 */
export const fastStagger: Variants = {
  animate: {
    transition: {
      staggerChildren: 0.05,
    },
  },
}

/**
 * Slow stagger for dramatic effect
 * Good for: hero sections, feature showcases
 */
export const slowStagger: Variants = {
  animate: {
    transition: {
      staggerChildren: 0.2,
    },
  },
}

/**
 * Child item for stagger containers
 * Use with staggerChildren variants
 */
export const staggerItem: Variants = {
  initial: { y: 20, opacity: 0 },
  animate: {
    y: 0,
    opacity: 1,
    transition: smoothSpring,
  },
}

// =============================================================================
// Interactive Animations
// =============================================================================

/**
 * Button hover and tap animations
 * Apply with whileHover and whileTap
 */
export const buttonAnimation = {
  whileHover: { scale: 1.05 },
  whileTap: { scale: 0.95 },
  transition: bouncySpring,
}

/**
 * Card hover animation - lift with shadow
 * Apply with whileHover
 */
export const cardHover = {
  whileHover: {
    y: -4,
    transition: smoothSpring,
  },
}

/**
 * Pulse animation - draw attention
 * Good for: notifications, highlights, CTAs
 */
export const pulse: Variants = {
  animate: {
    scale: [1, 1.05, 1],
    transition: {
      duration: 2,
      repeat: Infinity,
      repeatType: 'loop' as const,
    },
  },
}

/**
 * Shake animation - error feedback
 * Good for: form errors, invalid inputs
 */
export const shake: Variants = {
  animate: {
    x: [-10, 10, -10, 10, 0],
    transition: {
      duration: 0.4,
    },
  },
}

/**
 * Wiggle animation - playful attention
 * Good for: hints, tips, interactive elements
 */
export const wiggle: Variants = {
  animate: {
    rotate: [-5, 5, -5, 5, 0],
    transition: {
      duration: 0.5,
    },
  },
}

// =============================================================================
// Loading Animations
// =============================================================================

/**
 * Spinner rotation
 * Apply to loading spinner elements
 */
export const spinnerAnimation = {
  animate: {
    rotate: 360,
  },
  transition: {
    duration: 1,
    repeat: Infinity,
    ease: 'linear',
  },
}

/**
 * Pulse for loading state
 * Good for: skeleton loaders, loading placeholders
 */
export const loadingPulse: Variants = {
  animate: {
    opacity: [0.5, 1, 0.5],
    transition: {
      duration: 1.5,
      repeat: Infinity,
      ease: 'easeInOut',
    },
  },
}

/**
 * Shimmer effect for skeleton loaders
 */
export const shimmer: Variants = {
  animate: {
    backgroundPosition: ['200% 0', '-200% 0'],
    transition: {
      duration: 2,
      repeat: Infinity,
      ease: 'linear',
    },
  },
}

// =============================================================================
// Score Animations
// =============================================================================

/**
 * Count-up animation for score changes
 * Use with motion.span and useMotionValue
 */
export const scoreCountUp = {
  initial: { scale: 1 },
  animate: {
    scale: [1, 1.3, 1],
    transition: {
      duration: 0.5,
      ease: 'easeOut',
    },
  },
}

/**
 * Points awarded celebration
 * Good for: score increases, achievements
 */
export const pointsCelebration: Variants = {
  initial: { scale: 0, rotate: -180, opacity: 0 },
  animate: {
    scale: 1,
    rotate: 0,
    opacity: 1,
    transition: bouncySpring,
  },
  exit: {
    scale: 0,
    rotate: 180,
    opacity: 0,
    transition: { duration: 0.3 },
  },
}

// =============================================================================
// Toast/Notification Animations
// =============================================================================

/**
 * Toast slide in from top-right
 */
export const toastSlideIn: Variants = {
  initial: { x: 400, opacity: 0 },
  animate: {
    x: 0,
    opacity: 1,
    transition: smoothSpring,
  },
  exit: {
    x: 400,
    opacity: 0,
    transition: { duration: 0.2 },
  },
}

/**
 * Toast slide in from top
 */
export const toastSlideDown: Variants = {
  initial: { y: -100, opacity: 0 },
  animate: {
    y: 0,
    opacity: 1,
    transition: smoothSpring,
  },
  exit: {
    y: -100,
    opacity: 0,
    transition: { duration: 0.2 },
  },
}

// =============================================================================
// Utility Functions
// =============================================================================

/**
 * Get transition based on user's motion preference
 * Respects prefers-reduced-motion
 */
export function getAccessibleTransition(transition: Transition): Transition {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  if (prefersReducedMotion) {
    return { duration: 0.01 }
  }

  return transition
}

/**
 * Create a custom stagger configuration
 */
export function createStagger(delayChildren = 0, staggerChildren = 0.1): Transition {
  return {
    delayChildren,
    staggerChildren,
  }
}

/**
 * Create a custom spring configuration
 */
export function createSpring(
  stiffness = 400,
  damping = 17,
  mass = 1
): Transition {
  return {
    type: 'spring',
    stiffness,
    damping,
    mass,
  }
}
