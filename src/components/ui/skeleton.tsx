/**
 * Skeleton Loader Component
 *
 * Shimmer effect skeleton loaders for loading states.
 * Provides visual feedback while waiting for data to load.
 */

import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import { loadingPulse } from '@/lib/animations'

export interface SkeletonProps {
  /** Additional CSS classes */
  className?: string
  /** Whether to show shimmer effect (default: true) */
  shimmer?: boolean
}

/**
 * Skeleton loader with shimmer effect
 */
export function Skeleton({ className, shimmer = true }: SkeletonProps) {
  if (shimmer) {
    return (
      <motion.div
        className={cn('bg-muted rounded-md', className)}
        variants={loadingPulse}
        animate="animate"
      />
    )
  }

  return <div className={cn('bg-muted rounded-md', className)} />
}

/**
 * Skeleton for text lines
 */
export function SkeletonText({
  lines = 3,
  className,
}: {
  lines?: number
  className?: string
}) {
  return (
    <div className={cn('space-y-2', className)}>
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton
          key={i}
          className={cn('h-4', i === lines - 1 && 'w-4/5')}
        />
      ))}
    </div>
  )
}

/**
 * Skeleton for avatar/circular image
 */
export function SkeletonAvatar({
  size = 'md',
  className,
}: {
  size?: 'sm' | 'md' | 'lg'
  className?: string
}) {
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-16 h-16',
  }

  return (
    <Skeleton className={cn('rounded-full', sizeClasses[size], className)} />
  )
}

/**
 * Skeleton for card/panel
 */
export function SkeletonCard({ className }: { className?: string }) {
  return (
    <div className={cn('rounded-lg border p-4 space-y-3', className)}>
      <Skeleton className="h-6 w-3/4" />
      <SkeletonText lines={2} />
    </div>
  )
}
