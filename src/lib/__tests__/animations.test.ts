/**
 * Animations Unit Tests
 * Tests for animation variants and utility functions
 */

import { describe, it, expect, beforeEach, vi } from 'vitest'
import {
  bouncySpring,
  smoothSpring,
  snappySpring,
  gentleSpring,
  pageTransition,
  fadeIn,
  slideIn,
  scaleIn,
  bounceIn,
  staggerChildren,
  fastStagger,
  slowStagger,
  staggerItem,
  buttonAnimation,
  cardHover,
  pulse,
  shake,
  wiggle,
  spinnerAnimation,
  loadingPulse,
  shimmer,
  scoreCountUp,
  pointsCelebration,
  toastSlideIn,
  toastSlideDown,
  getAccessibleTransition,
  createStagger,
  createSpring,
} from '../animations'

describe('Spring Configurations', () => {
  it('should have valid bouncy spring config', () => {
    expect(bouncySpring).toHaveProperty('type', 'spring')
    expect(bouncySpring).toHaveProperty('stiffness')
    expect(bouncySpring).toHaveProperty('damping')
    expect(bouncySpring.stiffness).toBeGreaterThan(0)
    expect(bouncySpring.damping).toBeGreaterThan(0)
  })

  it('should have valid smooth spring config', () => {
    expect(smoothSpring).toHaveProperty('type', 'spring')
    expect(smoothSpring.stiffness).toBeGreaterThan(0)
    expect(smoothSpring.damping).toBeGreaterThan(0)
  })

  it('should have valid snappy spring config', () => {
    expect(snappySpring).toHaveProperty('type', 'spring')
    expect(snappySpring.stiffness).toBeGreaterThan(smoothSpring.stiffness ?? 0)
  })

  it('should have valid gentle spring config', () => {
    expect(gentleSpring).toHaveProperty('type', 'spring')
    expect(gentleSpring.stiffness).toBeLessThan(smoothSpring.stiffness ?? Infinity)
  })

  it('should have different stiffness values for different springs', () => {
    const stiffnesses = [
      bouncySpring.stiffness,
      smoothSpring.stiffness,
      snappySpring.stiffness,
      gentleSpring.stiffness,
    ]

    const uniqueStiffnesses = new Set(stiffnesses)
    expect(uniqueStiffnesses.size).toBeGreaterThan(1)
  })
})

describe('Page Transition Variants', () => {
  it('should have complete pageTransition variant', () => {
    expect(pageTransition).toHaveProperty('initial')
    expect(pageTransition).toHaveProperty('animate')
    expect(pageTransition).toHaveProperty('exit')
  })

  it('should have fadeIn variant with opacity', () => {
    expect(fadeIn.initial).toHaveProperty('opacity', 0)
    expect(fadeIn.animate).toHaveProperty('opacity', 1)
    expect(fadeIn.exit).toHaveProperty('opacity', 0)
  })

  it('should have slideIn variant with x and opacity', () => {
    expect(slideIn.initial).toHaveProperty('x')
    expect(slideIn.initial).toHaveProperty('opacity')
    expect(slideIn.animate).toHaveProperty('x', 0)
    expect(slideIn.animate).toHaveProperty('opacity', 1)
  })

  it('should have scaleIn variant with scale and opacity', () => {
    expect(scaleIn.initial).toHaveProperty('scale')
    expect(scaleIn.initial).toHaveProperty('opacity')
    expect(scaleIn.animate).toHaveProperty('scale', 1)
    expect(scaleIn.animate).toHaveProperty('opacity', 1)
  })

  it('should have bounceIn variant with all required properties', () => {
    expect(bounceIn.initial).toHaveProperty('y')
    expect(bounceIn.initial).toHaveProperty('opacity')
    expect(bounceIn.initial).toHaveProperty('scale')
    expect(bounceIn.animate).toHaveProperty('y', 0)
    expect(bounceIn.animate).toHaveProperty('opacity', 1)
    expect(bounceIn.animate).toHaveProperty('scale', 1)
  })
})

describe('Stagger Animations', () => {
  it('should have staggerChildren variant with transition', () => {
    expect(staggerChildren.animate).toHaveProperty('transition')
    const animateVariant = staggerChildren.animate as any
    expect(animateVariant.transition).toHaveProperty('staggerChildren')
  })

  it('should have different stagger delays', () => {
    const fastAnim = (fastStagger.animate as any).transition.staggerChildren
    const normalAnim = (staggerChildren.animate as any).transition.staggerChildren
    const slowAnim = (slowStagger.animate as any).transition.staggerChildren
    expect(fastAnim).toBeLessThan(normalAnim)
    expect(slowAnim).toBeGreaterThan(normalAnim)
  })

  it('should have staggerItem with initial and animate states', () => {
    expect(staggerItem).toHaveProperty('initial')
    expect(staggerItem).toHaveProperty('animate')
    expect(staggerItem.initial).toHaveProperty('opacity', 0)
    expect(staggerItem.animate).toHaveProperty('opacity', 1)
  })
})

describe('Interactive Animations', () => {
  it('should have buttonAnimation with hover and tap', () => {
    expect(buttonAnimation).toHaveProperty('whileHover')
    expect(buttonAnimation).toHaveProperty('whileTap')
    expect(buttonAnimation.whileHover).toHaveProperty('scale')
    expect(buttonAnimation.whileTap).toHaveProperty('scale')
  })

  it('should scale up on hover and down on tap', () => {
    expect(buttonAnimation.whileHover.scale).toBeGreaterThan(1)
    expect(buttonAnimation.whileTap.scale).toBeLessThan(1)
  })

  it('should have cardHover with whileHover property', () => {
    expect(cardHover).toHaveProperty('whileHover')
    expect(cardHover.whileHover).toHaveProperty('y')
  })

  it('should have pulse animation with repeat', () => {
    expect(pulse.animate).toHaveProperty('scale')
    expect(pulse.animate).toHaveProperty('transition')
    const animateVariant = pulse.animate as any
    expect(animateVariant.transition).toHaveProperty('repeat', Infinity)
  })

  it('should have shake animation with x movement', () => {
    expect(shake.animate).toHaveProperty('x')
    const animateVariant = shake.animate as any
    expect(Array.isArray(animateVariant.x)).toBe(true)
  })

  it('should have wiggle animation with rotation', () => {
    expect(wiggle.animate).toHaveProperty('rotate')
    const animateVariant = wiggle.animate as any
    expect(Array.isArray(animateVariant.rotate)).toBe(true)
  })
})

describe('Loading Animations', () => {
  it('should have spinner animation with rotation', () => {
    expect(spinnerAnimation.animate).toHaveProperty('rotate', 360)
    expect(spinnerAnimation.transition).toHaveProperty('repeat', Infinity)
    expect(spinnerAnimation.transition).toHaveProperty('ease', 'linear')
  })

  it('should have loadingPulse with opacity animation', () => {
    expect(loadingPulse.animate).toHaveProperty('opacity')
    const animateVariant = loadingPulse.animate as any
    expect(Array.isArray(animateVariant.opacity)).toBe(true)
    expect(animateVariant.transition).toHaveProperty('repeat', Infinity)
  })

  it('should have shimmer with background position animation', () => {
    expect(shimmer.animate).toHaveProperty('backgroundPosition')
    const animateVariant = shimmer.animate as any
    expect(Array.isArray(animateVariant.backgroundPosition)).toBe(true)
  })
})

describe('Score Animations', () => {
  it('should have scoreCountUp with scale animation', () => {
    expect(scoreCountUp).toHaveProperty('initial')
    expect(scoreCountUp).toHaveProperty('animate')
    expect(scoreCountUp.animate).toHaveProperty('scale')
    expect(Array.isArray(scoreCountUp.animate.scale)).toBe(true)
  })

  it('should have pointsCelebration with scale and rotate', () => {
    expect(pointsCelebration.initial).toHaveProperty('scale', 0)
    expect(pointsCelebration.initial).toHaveProperty('rotate')
    expect(pointsCelebration.animate).toHaveProperty('scale', 1)
    expect(pointsCelebration.animate).toHaveProperty('rotate', 0)
  })
})

describe('Toast Animations', () => {
  it('should have toastSlideIn with x and opacity', () => {
    expect(toastSlideIn.initial).toHaveProperty('x')
    expect(toastSlideIn.initial).toHaveProperty('opacity', 0)
    expect(toastSlideIn.animate).toHaveProperty('x', 0)
    expect(toastSlideIn.animate).toHaveProperty('opacity', 1)
  })

  it('should have toastSlideDown with y and opacity', () => {
    expect(toastSlideDown.initial).toHaveProperty('y')
    expect(toastSlideDown.initial).toHaveProperty('opacity', 0)
    expect(toastSlideDown.animate).toHaveProperty('y', 0)
    expect(toastSlideDown.animate).toHaveProperty('opacity', 1)
  })
})

describe('Utility Functions', () => {
  describe('getAccessibleTransition', () => {
    beforeEach(() => {
      // Reset matchMedia mock
      vi.clearAllMocks()
    })

    it('should return minimal duration when prefers-reduced-motion', () => {
      window.matchMedia = vi.fn().mockImplementation((query) => ({
        matches: query === '(prefers-reduced-motion: reduce)',
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }))

      const transition = getAccessibleTransition(bouncySpring)

      expect(transition).toHaveProperty('duration')
      expect(transition.duration).toBeLessThan(0.1)
    })

    it('should return original transition when motion is not reduced', () => {
      window.matchMedia = vi.fn().mockImplementation(() => ({
        matches: false,
        media: '',
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }))

      const transition = getAccessibleTransition(bouncySpring)

      expect(transition).toEqual(bouncySpring)
    })
  })

  describe('createStagger', () => {
    it('should create stagger with default values', () => {
      const stagger = createStagger()

      expect(stagger).toHaveProperty('delayChildren', 0)
      expect(stagger).toHaveProperty('staggerChildren', 0.1)
    })

    it('should create stagger with custom values', () => {
      const stagger = createStagger(0.5, 0.2)

      expect(stagger.delayChildren).toBe(0.5)
      expect(stagger.staggerChildren).toBe(0.2)
    })

    it('should accept partial parameters', () => {
      const stagger = createStagger(0.3)

      expect(stagger.delayChildren).toBe(0.3)
      expect(stagger.staggerChildren).toBe(0.1)
    })
  })

  describe('createSpring', () => {
    it('should create spring with default values', () => {
      const spring = createSpring()

      expect(spring).toHaveProperty('type', 'spring')
      expect(spring).toHaveProperty('stiffness', 400)
      expect(spring).toHaveProperty('damping', 17)
      expect(spring).toHaveProperty('mass', 1)
    })

    it('should create spring with custom values', () => {
      const spring = createSpring(300, 20, 2)

      expect(spring.stiffness).toBe(300)
      expect(spring.damping).toBe(20)
      expect(spring.mass).toBe(2)
    })

    it('should always include type as spring', () => {
      const spring = createSpring(100, 5, 0.5)

      expect(spring.type).toBe('spring')
    })
  })
})

describe('Animation Variant Structure', () => {
  it('should have consistent initial/animate structure', () => {
    const variants = [
      pageTransition,
      fadeIn,
      slideIn,
      scaleIn,
      bounceIn,
      staggerItem,
      pointsCelebration,
      toastSlideIn,
      toastSlideDown,
    ]

    variants.forEach((variant) => {
      expect(variant).toHaveProperty('initial')
      expect(variant).toHaveProperty('animate')
    })
  })

  it('should use GPU-accelerated properties', () => {
    // Check that variants use transform properties (x, y, scale, rotate) or opacity
    const gpuProperties = ['x', 'y', 'scale', 'rotate', 'opacity']

    const checkVariant = (obj: any) => {
      const keys = Object.keys(obj)
      // Should have at least one GPU-accelerated property
      const hasGPUProp = keys.some((key) => gpuProperties.includes(key))
      return hasGPUProp || keys.includes('transition')
    }

    expect(checkVariant(pageTransition.animate)).toBe(true)
    expect(checkVariant(fadeIn.animate)).toBe(true)
    expect(checkVariant(slideIn.animate)).toBe(true)
  })
})
