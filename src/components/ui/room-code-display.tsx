import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '@/lib/utils'
import { Button } from './button'
import { Copy, Check } from 'lucide-react'

export interface RoomCodeDisplayProps {
  /** 6-character room code */
  roomCode: string
  /** Whether to show the copy button (default: true) */
  showCopyButton?: boolean
  /** Additional CSS classes */
  className?: string
}

export function RoomCodeDisplay({
  roomCode,
  showCopyButton = true,
  className,
}: RoomCodeDisplayProps) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(roomCode)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (error) {
      console.error('Failed to copy room code:', error)
    }
  }

  return (
    <div className={cn('flex flex-col items-center gap-2', className)}>
      {/* Room Code Label */}
      <p className="text-sm font-sans font-medium text-muted-foreground uppercase tracking-wide">
        Room Code
      </p>

      {/* Room Code Display */}
      <div className="flex items-center gap-2">
        <motion.div
          className="relative bg-gradient-to-br from-primary/10 to-accent/10 px-6 py-3 rounded-2xl border-2 border-primary/20 shadow-lg"
          whileHover={{ scale: 1.02 }}
          transition={{ type: 'spring', stiffness: 400, damping: 17 }}
        >
          <code
            data-testid="room-code"
            className="text-4xl md:text-5xl font-display font-bold tracking-wider text-primary"
          >
            {roomCode}
          </code>
        </motion.div>

        {/* Copy Button */}
        {showCopyButton && (
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Button
              variant="outline"
              size="icon"
              onClick={handleCopy}
              className={cn(
                'h-12 w-12 rounded-xl transition-all duration-300',
                copied && 'bg-green-500 border-green-500 text-white hover:bg-green-600'
              )}
              aria-label={copied ? 'Copied!' : 'Copy room code'}
            >
              <AnimatePresence mode="wait">
                {copied ? (
                  <motion.div
                    key="check"
                    initial={{ scale: 0, rotate: -180 }}
                    animate={{ scale: 1, rotate: 0 }}
                    exit={{ scale: 0, rotate: 180 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Check className="w-5 h-5" />
                  </motion.div>
                ) : (
                  <motion.div
                    key="copy"
                    initial={{ scale: 0, rotate: 180 }}
                    animate={{ scale: 1, rotate: 0 }}
                    exit={{ scale: 0, rotate: -180 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Copy className="w-5 h-5" />
                  </motion.div>
                )}
              </AnimatePresence>
            </Button>
          </motion.div>
        )}
      </div>

      {/* Success Message */}
      <AnimatePresence>
        {copied && (
          <motion.p
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="text-sm font-sans font-medium text-green-600"
          >
            Copied to clipboard!
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  )
}
