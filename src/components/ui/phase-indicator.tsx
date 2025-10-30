import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import { Badge } from './badge'
import { Users, Pencil, Keyboard, Lightbulb, Trophy, Crown } from 'lucide-react'
import type { GamePhase } from '@/types'

export interface PhaseIndicatorProps {
  /** Current game phase */
  phase: GamePhase
  /** Additional CSS classes */
  className?: string
  /** Whether to show the phase label (default: true) */
  showLabel?: boolean
}

// Map phases to their display info
const PHASE_CONFIG: Record<
  GamePhase,
  {
    icon: typeof Users
    label: string
    color: string
    bgColor: string
  }
> = {
  lobby: {
    icon: Users,
    label: 'Lobby',
    color: 'text-blue-600',
    bgColor: 'bg-blue-100',
  },
  drawing: {
    icon: Pencil,
    label: 'Drawing',
    color: 'text-purple-600',
    bgColor: 'bg-purple-100',
  },
  submitting: {
    icon: Keyboard,
    label: 'Submitting',
    color: 'text-orange-600',
    bgColor: 'bg-orange-100',
  },
  guessing: {
    icon: Lightbulb,
    label: 'Guessing',
    color: 'text-yellow-600',
    bgColor: 'bg-yellow-100',
  },
  recap: {
    icon: Trophy,
    label: 'Round Recap',
    color: 'text-green-600',
    bgColor: 'bg-green-100',
  },
  final: {
    icon: Crown,
    label: 'Final Results',
    color: 'text-pink-600',
    bgColor: 'bg-pink-100',
  },
}

export function PhaseIndicator({
  phase,
  className,
  showLabel = true,
}: PhaseIndicatorProps) {
  const config = PHASE_CONFIG[phase]
  const Icon = config.icon

  return (
    <motion.div
      key={phase}
      initial={{ opacity: 0, scale: 0.8, y: -10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.8, y: 10 }}
      transition={{ duration: 0.3, type: 'spring', stiffness: 260, damping: 20 }}
      className={cn('inline-flex', className)}
    >
      <Badge
        variant="outline"
        className={cn(
          'flex items-center gap-2 px-4 py-2 text-base font-display font-semibold border-2 transition-all duration-300',
          config.bgColor,
          config.color,
          'border-current'
        )}
      >
        {/* Icon with animation */}
        <motion.div
          animate={{
            rotate: [0, 10, -10, 0],
            scale: [1, 1.1, 1],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            repeatType: 'loop',
            ease: 'easeInOut',
          }}
        >
          <Icon className="w-5 h-5" />
        </motion.div>

        {/* Phase Label */}
        {showLabel && <span>{config.label}</span>}
      </Badge>
    </motion.div>
  )
}
