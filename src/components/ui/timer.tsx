import { motion } from 'framer-motion'
import { cn, formatTime } from '@/lib/utils'
import { Progress } from './progress'
import { Clock } from 'lucide-react'
import { useSounds } from '@/hooks/useSounds'
import { useEffect, useRef } from 'react'

export interface TimerProps {
  /** Current time remaining in seconds */
  seconds: number
  /** Total time duration for progress calculation (in seconds) */
  totalSeconds?: number
  /** Threshold in seconds to trigger warning state (default: 10) */
  warningThreshold?: number
  /** Additional CSS classes */
  className?: string
}

export function Timer({
  seconds,
  totalSeconds = 60,
  warningThreshold = 10,
  className,
}: TimerProps) {
  const isWarning = seconds <= warningThreshold && seconds > 0
  const progress = totalSeconds > 0 ? (seconds / totalSeconds) * 100 : 0
  const { playSound } = useSounds()
  const hasPlayedWarning = useRef(false)

  // Play warning sound when timer hits threshold
  useEffect(() => {
    if (seconds === warningThreshold && !hasPlayedWarning.current) {
      playSound('timer-warning')
      hasPlayedWarning.current = true
    }

    // Reset flag when timer resets
    if (seconds > warningThreshold) {
      hasPlayedWarning.current = false
    }
  }, [seconds, warningThreshold, playSound])

  return (
    <motion.div
      className={cn(
        'flex flex-col items-center gap-2 p-4 rounded-2xl bg-white/90 backdrop-blur-sm shadow-lg min-w-[140px]',
        className
      )}
      animate={isWarning ? { scale: [1, 1.05, 1] } : { scale: 1 }}
      transition={{
        duration: 0.5,
        repeat: isWarning ? Infinity : 0,
        repeatType: 'loop',
      }}
    >
      {/* Timer Icon and Display */}
      <div className="flex items-center gap-2">
        <Clock
          className={cn(
            'w-5 h-5 transition-colors duration-300',
            isWarning ? 'text-destructive' : 'text-primary'
          )}
        />
        <motion.div
          className={cn(
            'text-3xl font-display font-bold tabular-nums transition-colors duration-300',
            isWarning ? 'text-destructive' : 'text-foreground'
          )}
          key={seconds}
          initial={{ scale: 1.2, opacity: 0.8 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.2 }}
        >
          {formatTime(seconds)}
        </motion.div>
      </div>

      {/* Progress Bar */}
      <Progress
        value={progress}
        className={cn(
          'h-2 w-full transition-all duration-300',
          isWarning && 'bg-destructive/20'
        )}
        indicatorClassName={cn(
          'transition-colors duration-300',
          isWarning ? 'bg-destructive' : 'bg-primary'
        )}
      />
    </motion.div>
  )
}
