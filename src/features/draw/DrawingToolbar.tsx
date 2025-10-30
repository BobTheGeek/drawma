/**
 * DrawingToolbar Component
 *
 * Provides drawing controls:
 * - Brush size selector (Thin, Medium, Thick)
 * - Undo last stroke button
 * - Clear canvas button (with confirmation)
 *
 * Integration:
 * - Uses shadcn Button components
 * - Integrates with drawing store for state
 */

import { useState } from 'react'
import { Button } from '../../components/ui/button'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '../../components/ui/alert-dialog'
import { Undo, Trash2 } from 'lucide-react'

export interface DrawingToolbarProps {
  /**
   * Callback when brush size changes
   */
  onBrushSizeChange: (size: number) => void

  /**
   * Callback when undo is clicked
   */
  onUndo: () => void

  /**
   * Callback when clear is confirmed
   */
  onClear: () => void

  /**
   * Current brush size (for highlighting active button)
   */
  currentBrushSize?: number

  /**
   * Whether undo is available
   */
  canUndo?: boolean

  /**
   * Whether toolbar should be disabled
   */
  disabled?: boolean

  /**
   * Additional CSS classes
   */
  className?: string
}

/**
 * Brush size presets
 */
const BRUSH_SIZES = {
  thin: 2,
  medium: 4,
  thick: 8,
} as const

/**
 * DrawingToolbar - Controls for drawing operations
 */
export function DrawingToolbar({
  onBrushSizeChange,
  onUndo,
  onClear,
  currentBrushSize = BRUSH_SIZES.medium,
  canUndo = false,
  disabled = false,
  className = '',
}: DrawingToolbarProps) {
  const [clearDialogOpen, setClearDialogOpen] = useState(false)

  /**
   * Handle brush size button click
   */
  const handleBrushSizeClick = (size: number) => {
    if (!disabled) {
      onBrushSizeChange(size)
    }
  }

  /**
   * Handle undo button click
   */
  const handleUndoClick = () => {
    if (!disabled && canUndo) {
      onUndo()
    }
  }

  /**
   * Handle clear confirmation
   */
  const handleClearConfirm = () => {
    if (!disabled) {
      onClear()
      setClearDialogOpen(false)
    }
  }

  return (
    <div
      className={`drawing-toolbar flex items-center gap-2 p-4 bg-background border rounded-lg ${className}`}
    >
      {/* Brush Size Section */}
      <div className="flex items-center gap-2 border-r pr-4">
        <span className="text-sm font-medium text-muted-foreground">Brush:</span>

        {/* Thin Brush */}
        <Button
          variant={currentBrushSize === BRUSH_SIZES.thin ? 'default' : 'outline'}
          size="sm"
          onClick={() => handleBrushSizeClick(BRUSH_SIZES.thin)}
          disabled={disabled}
          className="relative"
          title="Thin brush (2px)"
        >
          <div className="flex items-center gap-2">
            <div
              className="rounded-full bg-current"
              style={{
                width: '6px',
                height: '6px',
              }}
            />
            <span>Thin</span>
          </div>
        </Button>

        {/* Medium Brush */}
        <Button
          variant={currentBrushSize === BRUSH_SIZES.medium ? 'default' : 'outline'}
          size="sm"
          onClick={() => handleBrushSizeClick(BRUSH_SIZES.medium)}
          disabled={disabled}
          className="relative"
          title="Medium brush (4px)"
        >
          <div className="flex items-center gap-2">
            <div
              className="rounded-full bg-current"
              style={{
                width: '10px',
                height: '10px',
              }}
            />
            <span>Medium</span>
          </div>
        </Button>

        {/* Thick Brush */}
        <Button
          variant={currentBrushSize === BRUSH_SIZES.thick ? 'default' : 'outline'}
          size="sm"
          onClick={() => handleBrushSizeClick(BRUSH_SIZES.thick)}
          disabled={disabled}
          className="relative"
          title="Thick brush (8px)"
        >
          <div className="flex items-center gap-2">
            <div
              className="rounded-full bg-current"
              style={{
                width: '14px',
                height: '14px',
              }}
            />
            <span>Thick</span>
          </div>
        </Button>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-2">
        {/* Undo Button */}
        <Button
          variant="outline"
          size="sm"
          onClick={handleUndoClick}
          disabled={disabled || !canUndo}
          title="Undo last stroke (Ctrl+Z)"
        >
          <Undo className="w-4 h-4 mr-2" />
          Undo
        </Button>

        {/* Clear Canvas Button with Confirmation */}
        <AlertDialog open={clearDialogOpen} onOpenChange={setClearDialogOpen}>
          <AlertDialogTrigger
            onClick={() => !disabled && setClearDialogOpen(true)}
            disabled={disabled}
            className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-destructive text-destructive-foreground hover:bg-destructive/90 h-9 px-3"
            title="Clear entire canvas"
          >
            <Trash2 className="w-4 h-4 mr-2" />
            Clear
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Clear Canvas?</AlertDialogTitle>
              <AlertDialogDescription>
                This will permanently remove all strokes from the canvas. This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleClearConfirm}>
                Clear Canvas
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  )
}

// Export brush size presets for external use
export { BRUSH_SIZES }
