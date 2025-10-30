/**
 * Volume Control Component
 *
 * Toggle button for muting/unmuting game audio.
 * Displays volume icon when unmuted, muted icon when muted.
 * Persists mute state to localStorage.
 */

import { Volume2, VolumeX } from 'lucide-react'
import { Button } from './button'
import { useSounds } from '@/hooks/useSounds'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

export interface VolumeControlProps {
  /** Additional CSS classes */
  className?: string
  /** Button size variant */
  size?: 'default' | 'sm' | 'lg' | 'icon'
}

/**
 * Volume control toggle button with mute state
 */
export function VolumeControl({ className, size = 'icon' }: VolumeControlProps) {
  const { isMuted, toggleMute } = useSounds()

  return (
    <Button
      variant="ghost"
      size={size}
      onClick={toggleMute}
      className={cn('relative', className)}
      aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
      title={isMuted ? 'Unmute audio' : 'Mute audio'}
    >
      <motion.div
        key={isMuted ? 'muted' : 'unmuted'}
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.8, opacity: 0 }}
        transition={{ duration: 0.2 }}
      >
        {isMuted ? (
          <VolumeX className="w-5 h-5 text-muted-foreground" />
        ) : (
          <Volume2 className="w-5 h-5 text-foreground" />
        )}
      </motion.div>
    </Button>
  )
}
