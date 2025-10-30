/**
 * Avatar Creation Screen
 *
 * Allows players to:
 * - Draw their avatar on a mini canvas (300x300px)
 * - Enter their player name (1-20 characters)
 * - See their assigned color
 * - Save and proceed to lobby
 */

import { useState, useCallback, useEffect } from 'react'
import { motion } from 'framer-motion'
import { GameLayout } from '@/components/layout/GameLayout'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card } from '@/components/ui/card'
import { DrawingCanvas } from '@/features/draw/DrawingCanvas'
import { DrawingToolbar, BRUSH_SIZES } from '@/features/draw/DrawingToolbar'
import { usePlayerStore } from '@/stores/playerStore'
import { useDrawingStore } from '@/stores/drawingStore'
import { useGameStore } from '@/stores/gameStore'
import { getUsedColors, addPlayerToGame } from '@/services/firestore'
import { ArrowRight, Sparkles } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Stroke } from '@/types'

export interface AvatarCreationProps {
  /** Callback when avatar creation is complete */
  onComplete: () => void
}

export function AvatarCreation({ onComplete }: AvatarCreationProps) {
  const [name, setName] = useState('')
  const [brushSize, setBrushSize] = useState<number>(BRUSH_SIZES.medium)
  const [nameError, setNameError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const localPlayer = usePlayerStore((state) => state.localPlayer)
  const setLocalPlayer = usePlayerStore((state) => state.setLocalPlayer)
  const assignPlayerColor = usePlayerStore((state) => state.assignPlayerColor)
  const roomCode = useGameStore((state) => state.roomCode)
  const strokes = useDrawingStore((state) => state.strokes)
  const addStroke = useDrawingStore((state) => state.addStroke)
  const undoLastStroke = useDrawingStore((state) => state.undoLastStroke)
  const clearCanvas = useDrawingStore((state) => state.clearCanvas)

  // State for player color (will be assigned after checking Firebase)
  const [playerColor, setPlayerColor] = useState<string>(localPlayer?.color || '')

  /**
   * Assign unique color on mount by checking Firebase
   */
  useEffect(() => {
    const assignUniqueColor = async () => {
      if (!roomCode) {
        console.error('No room code available')
        return
      }

      // If player already has a color, use it
      if (localPlayer?.color) {
        setPlayerColor(localPlayer.color)
        return
      }

      try {
        // Fetch colors already in use from Firebase
        const usedColors = await getUsedColors(roomCode)

        // Assign a unique color
        const newColor = assignPlayerColor(usedColors)
        setPlayerColor(newColor)

        // Update local player with the new color
        if (localPlayer) {
          setLocalPlayer({
            ...localPlayer,
            color: newColor,
          })
        }
      } catch (err) {
        console.error('Failed to assign player color:', err)
        // Fallback to first color if Firebase fetch fails
        setPlayerColor('#FF6B6B')
      }
    }

    assignUniqueColor()
  }, [roomCode, localPlayer?.id]) // Only run when roomCode or player ID changes

  /**
   * Handle stroke completion from canvas
   */
  const handleStrokeComplete = useCallback(
    (stroke: Stroke) => {
      addStroke(stroke)
    },
    [addStroke]
  )

  /**
   * Validate player name
   */
  const validateName = (value: string): boolean => {
    const trimmed = value.trim()

    if (trimmed.length === 0) {
      setNameError('Name is required')
      return false
    }

    if (trimmed.length < 1 || trimmed.length > 20) {
      setNameError('Name must be 1-20 characters')
      return false
    }

    setNameError('')
    return true
  }

  /**
   * Handle name input change
   */
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setName(value)
    if (nameError) {
      validateName(value)
    }
  }

  /**
   * Convert canvas to base64 image data
   */
  const captureAvatar = async (): Promise<string> => {
    // Create a temporary canvas to render the avatar
    const canvas = document.createElement('canvas')
    canvas.width = 300
    canvas.height = 300
    const ctx = canvas.getContext('2d')

    if (!ctx) {
      throw new Error('Failed to get canvas context')
    }

    // Fill white background
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, 300, 300)

    // Render all strokes
    strokes.forEach((stroke) => {
      if (stroke.points.length < 2) return

      ctx.strokeStyle = stroke.color
      ctx.lineWidth = stroke.size
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'

      ctx.beginPath()
      const firstPoint = stroke.points[0]
      ctx.moveTo(firstPoint.x * 300, firstPoint.y * 300)

      for (let i = 1; i < stroke.points.length; i++) {
        const point = stroke.points[i]
        ctx.lineTo(point.x * 300, point.y * 300)
      }

      ctx.stroke()
    })

    // Convert to base64
    return canvas.toDataURL('image/png')
  }

  /**
   * Handle Ready button click
   */
  const handleReady = async () => {
    // Validate name
    if (!validateName(name)) {
      return
    }

    // Ensure player has drawn something
    if (strokes.length === 0) {
      setNameError('Please draw your avatar!')
      return
    }

    // Ensure room code exists
    if (!roomCode) {
      setNameError('No room code found. Please try again.')
      return
    }

    // Ensure color is assigned
    if (!playerColor) {
      setNameError('Failed to assign player color. Please try again.')
      return
    }

    setIsSubmitting(true)

    try {
      // Capture avatar as base64 image
      const avatarData = await captureAvatar()

      // Create or update local player
      const playerId = localPlayer?.id || `player_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`

      const updatedPlayer = {
        id: playerId,
        name: name.trim(),
        avatar: avatarData,
        color: playerColor,
        score: 0,
        isSpectator: false,
        connected: true,
        isHost: localPlayer?.isHost || false,
      }

      // Save to player store
      setLocalPlayer(updatedPlayer)

      // Write player to Firebase
      await addPlayerToGame(roomCode, updatedPlayer)

      // Navigate to lobby
      onComplete()
    } catch (err) {
      console.error('Failed to save avatar:', err)
      if (err instanceof Error) {
        setNameError(err.message)
      } else {
        setNameError('Failed to save avatar. Please try again.')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <GameLayout centerContent maxWidth="xl">
      <motion.div
        className="w-full space-y-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-5xl md:text-6xl font-bold font-display text-transparent bg-clip-text bg-gradient-to-r from-purple-600 via-pink-500 to-yellow-500">
            Create Your Avatar
          </h1>
          <p className="text-lg text-gray-600">
            Draw yourself and choose your name!
          </p>
        </div>

        {/* Main Card */}
        <Card className="p-6 md:p-8 bg-white/90 backdrop-blur-sm shadow-2xl">
          <div className="grid md:grid-cols-2 gap-8">
            {/* Canvas Section */}
            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-lg font-display font-semibold">
                  Draw Your Avatar
                </Label>
                <p className="text-sm text-muted-foreground">
                  Draw a self-portrait or whatever you like!
                </p>
              </div>

              {/* Color Badge */}
              <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                <div
                  className="w-8 h-8 rounded-full border-2 border-border shadow-sm"
                  style={{ backgroundColor: playerColor }}
                />
                <div className="flex-1">
                  <p className="text-sm font-medium">Your Color</p>
                  <p className="text-xs text-muted-foreground">
                    This is your unique player color
                  </p>
                </div>
              </div>

              {/* Canvas */}
              <div className="relative aspect-square w-full max-w-[300px] mx-auto bg-white rounded-lg border-4 border-border shadow-xl overflow-hidden">
                <DrawingCanvas
                  color={playerColor}
                  brushSize={brushSize}
                  onStrokeComplete={handleStrokeComplete}
                />
              </div>

              {/* Drawing Toolbar */}
              <DrawingToolbar
                onBrushSizeChange={setBrushSize}
                onUndo={undoLastStroke}
                onClear={clearCanvas}
                currentBrushSize={brushSize}
                canUndo={strokes.length > 0}
                className="w-full max-w-[300px] mx-auto"
              />
            </div>

            {/* Name Input Section */}
            <div className="flex flex-col justify-center space-y-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="player-name" className="text-lg font-display font-semibold">
                    Choose Your Name
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    This is how other players will see you
                  </p>
                </div>

                <div className="space-y-2">
                  <Input
                    id="player-name"
                    type="text"
                    placeholder="Enter your name..."
                    value={name}
                    onChange={handleNameChange}
                    disabled={isSubmitting}
                    maxLength={20}
                    className={cn(
                      'h-14 text-lg',
                      nameError && 'border-destructive focus-visible:ring-destructive'
                    )}
                  />

                  {/* Character Count */}
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>1-20 characters</span>
                    <span>{name.length}/20</span>
                  </div>

                  {/* Error Message */}
                  {nameError && (
                    <motion.p
                      className="text-sm text-destructive"
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                    >
                      {nameError}
                    </motion.p>
                  )}
                </div>
              </div>

              {/* Preview Section */}
              <div className="p-4 bg-muted rounded-lg space-y-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-yellow-500" />
                  <p className="text-sm font-medium">Preview</p>
                </div>
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-full border-2 border-border"
                    style={{ backgroundColor: playerColor }}
                  />
                  <p className="text-lg font-display font-semibold">
                    {name.trim() || 'Your Name'}
                  </p>
                </div>
              </div>

              {/* Ready Button */}
              <Button
                size="lg"
                className="w-full h-14 text-lg font-display"
                onClick={handleReady}
                disabled={isSubmitting || name.trim().length === 0 || strokes.length === 0}
              >
                {isSubmitting ? (
                  'Saving...'
                ) : (
                  <>
                    Ready to Play
                    <ArrowRight className="ml-2 w-5 h-5" />
                  </>
                )}
              </Button>
            </div>
          </div>
        </Card>

        {/* Tip */}
        <motion.div
          className="text-center text-sm text-gray-600"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <p>Tip: Keep it simple! Small avatars work best.</p>
        </motion.div>
      </motion.div>
    </GameLayout>
  )
}
