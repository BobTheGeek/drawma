import { ReactNode } from 'react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import type { GamePhase } from '@/types'

export interface GameLayoutProps {
  /** Child content to render in the main area */
  children: ReactNode
  /** Whether to show the header section (default: true) */
  showHeader?: boolean
  /** Whether to show the footer section (default: true) */
  showFooter?: boolean
  /** Current game phase for background gradient */
  phase?: GamePhase
  /** Custom header content (optional) */
  header?: ReactNode
  /** Custom footer content (optional) */
  footer?: ReactNode
  /** Additional CSS classes for the container */
  className?: string
}

// Phase-based background gradients
const PHASE_GRADIENTS: Record<GamePhase, string> = {
  lobby: 'from-blue-100 via-purple-100 to-pink-100',
  drawing: 'from-purple-100 via-pink-100 to-orange-100',
  submitting: 'from-orange-100 via-yellow-100 to-green-100',
  guessing: 'from-yellow-100 via-green-100 to-teal-100',
  recap: 'from-green-100 via-teal-100 to-blue-100',
  final: 'from-pink-100 via-purple-100 to-indigo-100',
}

export function GameLayout({
  children,
  showHeader = true,
  showFooter = true,
  phase = 'lobby',
  header,
  footer,
  className,
}: GameLayoutProps) {
  return (
    <div
      className={cn(
        'min-h-screen bg-gradient-to-br transition-all duration-1000',
        PHASE_GRADIENTS[phase]
      )}
    >
      {/* Header Section */}
      {showHeader && (
        <motion.header
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="sticky top-0 z-40 backdrop-blur-lg bg-white/70 border-b border-gray-200/50 shadow-sm"
        >
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
            <div className="flex items-center justify-between py-4">
              {header || (
                <div className="flex items-center gap-4">
                  {/* Default header - can be customized via header prop */}
                  <h1 className="text-2xl md:text-3xl font-display font-bold text-primary">
                    Drawma
                  </h1>
                </div>
              )}
            </div>
          </div>
        </motion.header>
      )}

      {/* Main Content Area */}
      <motion.main
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className={cn(
          'container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl',
          'py-6 md:py-8 lg:py-12',
          showFooter ? 'min-h-[calc(100vh-theme(spacing.32))]' : 'min-h-screen',
          className
        )}
      >
        {children}
      </motion.main>

      {/* Footer Section */}
      {showFooter && (
        <motion.footer
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="sticky bottom-0 z-40 backdrop-blur-lg bg-white/70 border-t border-gray-200/50 shadow-sm mt-auto"
        >
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
            <div className="flex items-center justify-between py-4">
              {footer || (
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  {/* Default footer - can be customized via footer prop */}
                  <p className="font-sans">Made with love by Drawma Team</p>
                </div>
              )}
            </div>
          </div>
        </motion.footer>
      )}
    </div>
  )
}
