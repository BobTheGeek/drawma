/**
 * GameLayout Component
 *
 * Provides consistent layout wrapper for all game screens
 * Features:
 * - Playful gradient background
 * - Responsive container
 * - Optional header/footer slots
 * - Centered content area
 */

import { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export interface GameLayoutProps {
  /** Main content to display */
  children: ReactNode
  /** Optional header content (timer, room code, etc.) */
  header?: ReactNode
  /** Optional footer content (buttons, etc.) */
  footer?: ReactNode
  /** Additional CSS classes */
  className?: string
  /** Center content vertically */
  centerContent?: boolean
  /** Max width constraint */
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full'
}

export function GameLayout({
  children,
  header,
  footer,
  className,
  centerContent = false,
  maxWidth = 'full',
}: GameLayoutProps) {
  const maxWidthClasses = {
    sm: 'max-w-screen-sm',
    md: 'max-w-screen-md',
    lg: 'max-w-screen-lg',
    xl: 'max-w-screen-xl',
    '2xl': 'max-w-screen-2xl',
    full: 'max-w-full',
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-100 via-pink-50 to-yellow-100">
      <div className={cn('min-h-screen flex flex-col', className)}>
        {/* Header Section */}
        {header && (
          <header className="w-full px-4 py-4 md:px-6 md:py-6">
            <div className={cn('mx-auto', maxWidthClasses[maxWidth])}>
              {header}
            </div>
          </header>
        )}

        {/* Main Content */}
        <main
          className={cn(
            'flex-1 w-full px-4 py-6 md:px-6',
            centerContent && 'flex items-center justify-center'
          )}
        >
          <div className={cn('mx-auto h-full', maxWidthClasses[maxWidth])}>
            {children}
          </div>
        </main>

        {/* Footer Section */}
        {footer && (
          <footer className="w-full px-4 py-4 md:px-6 md:py-6">
            <div className={cn('mx-auto', maxWidthClasses[maxWidth])}>
              {footer}
            </div>
          </footer>
        )}
      </div>
    </div>
  )
}
