import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence, useSpring, useTransform } from 'framer-motion'
import { cn } from '@/lib/utils'
import { TrendingUp } from 'lucide-react'

export interface ScoreDisplayProps {
  /** Current score value */
  score: number
  /** Score change/delta (optional, shows +X indicator) */
  delta?: number
  /** Whether to animate the score count-up (default: true) */
  animate?: boolean
  /** Additional CSS classes */
  className?: string
  /** Label to display above score (default: "Score") */
  label?: string
}

export function ScoreDisplay({
  score,
  delta,
  animate = true,
  className,
  label = 'Score',
}: ScoreDisplayProps) {
  const [displayedScore, setDisplayedScore] = useState(score)
  const [showDelta, setShowDelta] = useState(false)
  const previousScoreRef = useRef(score)

  // Spring animation for smooth counting
  const springScore = useSpring(score, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.5,
  })

  const displayScore = useTransform(springScore, (value) => Math.round(value))

  // Update spring when score changes
  useEffect(() => {
    if (animate) {
      springScore.set(score)
    } else {
      setDisplayedScore(score)
    }
  }, [score, animate, springScore])

  // Subscribe to spring changes
  useEffect(() => {
    const unsubscribe = displayScore.on('change', (latest) => {
      setDisplayedScore(latest)
    })
    return unsubscribe
  }, [displayScore])

  // Show delta indicator when score increases
  useEffect(() => {
    if (delta && delta > 0 && score !== previousScoreRef.current) {
      setShowDelta(true)
      const timer = setTimeout(() => setShowDelta(false), 2000)
      previousScoreRef.current = score
      return () => clearTimeout(timer)
    }
  }, [delta, score])

  return (
    <div className={cn('relative flex flex-col items-center gap-1', className)}>
      {/* Label */}
      <p className="text-sm font-sans font-medium text-muted-foreground uppercase tracking-wide">
        {label}
      </p>

      {/* Score Container */}
      <div className="relative">
        {/* Main Score Display */}
        <motion.div
          className="flex items-center gap-2 px-6 py-3 bg-gradient-to-br from-primary/10 to-accent/10 rounded-2xl border-2 border-primary/20 shadow-lg"
          animate={
            showDelta
              ? {
                  scale: [1, 1.1, 1],
                  y: [0, -4, 0],
                }
              : { scale: 1, y: 0 }
          }
          transition={{ duration: 0.4, ease: 'easeOut' }}
        >
          <span className="text-4xl md:text-5xl font-display font-bold tabular-nums text-primary">
            {displayedScore.toLocaleString()}
          </span>
        </motion.div>

        {/* Delta Indicator */}
        <AnimatePresence>
          {showDelta && delta && delta > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 0, scale: 0.8 }}
              animate={{ opacity: 1, y: -40, scale: 1 }}
              exit={{ opacity: 0, y: -60, scale: 0.8 }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
              className="absolute -top-8 left-1/2 -translate-x-1/2 z-10"
            >
              <div className="flex items-center gap-1 bg-green-500 text-white px-3 py-1.5 rounded-full shadow-lg">
                <TrendingUp className="w-4 h-4" />
                <span className="text-lg font-display font-bold tabular-nums">
                  +{delta.toLocaleString()}
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
