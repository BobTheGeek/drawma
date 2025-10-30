import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import { Card } from './card'
import { Check } from 'lucide-react'
import type { Answer } from '@/types'
import { useSounds } from '@/hooks/useSounds'

export interface AnswerCardProps {
  /** Answer data to display */
  answer: Answer
  /** Whether this answer is selected */
  selected: boolean
  /** Click handler */
  onClick: () => void
  /** Whether the card is disabled (e.g., after guessing) */
  disabled?: boolean
  /** Additional CSS classes */
  className?: string
}

export function AnswerCard({
  answer,
  selected,
  onClick,
  disabled = false,
  className,
}: AnswerCardProps) {
  const { playSound } = useSounds()

  const handleClick = () => {
    if (!disabled) {
      playSound('button-click')
      onClick()
    }
  }
  return (
    <motion.div
      whileHover={!disabled ? { scale: 1.02, y: -4 } : {}}
      whileTap={!disabled ? { scale: 0.98 } : {}}
      transition={{ type: 'spring', stiffness: 400, damping: 17 }}
      className={cn('touch-manipulation', className)}
    >
      <Card
        className={cn(
          'relative overflow-hidden cursor-pointer transition-all duration-300 min-h-[80px] flex items-center justify-center p-6',
          'hover:shadow-xl',
          // Default state
          !selected && !disabled && 'bg-white/90 border-2 border-muted hover:border-primary/50',
          // Selected state
          selected && !disabled && 'bg-gradient-to-br from-primary to-accent border-4 border-primary shadow-xl',
          // Disabled state
          disabled && 'opacity-50 cursor-not-allowed hover:shadow-none',
          // Make sure touch target is large enough
          'min-h-[44px]'
        )}
        onClick={!disabled ? handleClick : undefined}
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-pressed={selected}
        aria-disabled={disabled}
        onKeyDown={(e) => {
          if (!disabled && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault()
            handleClick()
          }
        }}
      >
        {/* Background pattern for selected state */}
        {selected && (
          <motion.div
            className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
          />
        )}

        {/* Answer text */}
        <p
          className={cn(
            'text-lg font-display font-semibold text-center relative z-10 transition-colors duration-300',
            selected ? 'text-white' : 'text-foreground'
          )}
        >
          {answer.text}
        </p>

        {/* Checkmark for selected state */}
        {selected && (
          <motion.div
            className="absolute top-2 right-2 bg-white rounded-full p-1.5 shadow-lg z-10"
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 0, rotate: 180 }}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
          >
            <Check className="w-4 h-4 text-primary" />
          </motion.div>
        )}

        {/* Ripple effect on click */}
        {!disabled && (
          <motion.div
            className="absolute inset-0 rounded-lg"
            initial={{ scale: 0, opacity: 0.3 }}
            animate={{ scale: 2, opacity: 0 }}
            transition={{ duration: 0.6 }}
            key={selected ? 'selected' : 'unselected'}
          />
        )}
      </Card>
    </motion.div>
  )
}
