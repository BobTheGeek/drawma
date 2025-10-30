/**
 * DrawingDemo - Standalone Test Component
 *
 * Use this component to test the drawing system without Firebase.
 * Run in development mode to verify:
 * - Canvas rendering
 * - Mouse/touch input
 * - Toolbar controls
 * - Undo/clear functionality
 * - Export image
 *
 * To use:
 * 1. Import in App.tsx: import { DrawingDemo } from './features/draw/DrawingDemo'
 * 2. Render: <DrawingDemo />
 * 3. Test on desktop and mobile devices
 */

import { useState } from 'react'
import { DrawingCanvas } from './DrawingCanvas'
import { DrawingToolbar, BRUSH_SIZES } from './DrawingToolbar'
import { DrawingViewer } from './DrawingViewer'
import { useDrawingStore, useStrokes } from '../../stores/drawingStore'
import { Button } from '../../components/ui/button'
import type { Stroke } from '../../types'

export function DrawingDemo() {
  const [brushSize, setBrushSize] = useState<number>(BRUSH_SIZES.medium)
  const [playerColor] = useState('#FF5733')
  const [showViewer, setShowViewer] = useState(false)
  const [exportedImage, setExportedImage] = useState<string | null>(null)

  const strokes = useStrokes()
  const undoLastStroke = useDrawingStore((state) => state.undoLastStroke)
  const clearCanvas = useDrawingStore((state) => state.clearCanvas)
  const canUndo = useDrawingStore((state) => state.canUndo)
  const getCanvasAsImage = useDrawingStore((state) => state.getCanvasAsImage)
  const reset = useDrawingStore((state) => state.reset)

  const handleStrokeComplete = (stroke: Stroke) => {
    console.log('✅ Stroke completed:', {
      points: stroke.points.length,
      color: stroke.color,
      size: stroke.size,
    })
  }

  const handleExport = () => {
    const canvas = document.querySelector('.drawing-canvas') as HTMLCanvasElement
    if (canvas) {
      const imageData = getCanvasAsImage(canvas)
      setExportedImage(imageData)
      console.log('📸 Canvas exported:', imageData.substring(0, 50) + '...')
    }
  }

  const handleReset = () => {
    reset()
    setExportedImage(null)
    console.log('🔄 Drawing system reset')
  }

  return (
    <div className="drawing-demo h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <div className="demo-header bg-white border-b p-4">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-2xl font-bold mb-2">Drawing Canvas Demo</h1>
          <p className="text-sm text-muted-foreground">
            Test the drawing system - Try drawing with mouse or touch!
          </p>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="stats-bar bg-blue-50 border-b p-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between text-sm">
          <div className="flex gap-6">
            <div>
              <span className="font-medium">Strokes:</span>{' '}
              <span className="text-blue-600">{strokes.length}</span>
            </div>
            <div>
              <span className="font-medium">Total Points:</span>{' '}
              <span className="text-blue-600">
                {strokes.reduce((sum, s) => sum + s.points.length, 0)}
              </span>
            </div>
            <div>
              <span className="font-medium">Brush Size:</span>{' '}
              <span className="text-blue-600">{brushSize}px</span>
            </div>
            <div>
              <span className="font-medium">Color:</span>{' '}
              <span
                className="inline-block w-4 h-4 rounded-full border ml-1 align-middle"
                style={{ backgroundColor: playerColor }}
              />
            </div>
          </div>

          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowViewer(!showViewer)}
            >
              {showViewer ? 'Hide' : 'Show'} Viewer
            </Button>
            <Button variant="outline" size="sm" onClick={handleExport}>
              Export Image
            </Button>
            <Button variant="destructive" size="sm" onClick={handleReset}>
              Reset Demo
            </Button>
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="toolbar-container bg-white border-b p-4">
        <div className="max-w-7xl mx-auto">
          <DrawingToolbar
            onBrushSizeChange={setBrushSize}
            onUndo={undoLastStroke}
            onClear={clearCanvas}
            currentBrushSize={brushSize}
            canUndo={canUndo}
          />
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-hidden">
        <div className="max-w-7xl mx-auto h-full p-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 h-full">
            {/* Drawing Canvas */}
            <div className="bg-white rounded-lg shadow-lg overflow-hidden">
              <div className="bg-gray-800 text-white px-4 py-2 font-medium">
                Drawing Canvas (Interactive)
              </div>
              <div className="h-[calc(100%-40px)] relative">
                <DrawingCanvas
                  color={playerColor}
                  brushSize={brushSize}
                  disabled={false}
                  onStrokeComplete={handleStrokeComplete}
                />
              </div>
            </div>

            {/* Viewer or Export Preview */}
            <div className="bg-white rounded-lg shadow-lg overflow-hidden">
              <div className="bg-gray-800 text-white px-4 py-2 font-medium">
                {showViewer ? 'Drawing Viewer (Read-only)' : 'Exported Image'}
              </div>
              <div className="h-[calc(100%-40px)] relative">
                {showViewer ? (
                  <DrawingViewer strokes={strokes} backgroundColor="#ffffff" />
                ) : exportedImage ? (
                  <div className="w-full h-full flex items-center justify-center p-4">
                    <img
                      src={exportedImage}
                      alt="Exported canvas"
                      className="max-w-full max-h-full border rounded shadow-lg"
                    />
                  </div>
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                    <div className="text-center">
                      <p className="text-lg mb-2">No exported image yet</p>
                      <p className="text-sm">Click "Export Image" to preview</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Console Output */}
      <div className="console bg-gray-900 text-gray-100 p-4 border-t border-gray-700">
        <div className="max-w-7xl mx-auto">
          <p className="text-xs font-mono">
            💡 Open browser DevTools Console to see detailed stroke logs
          </p>
        </div>
      </div>
    </div>
  )
}
