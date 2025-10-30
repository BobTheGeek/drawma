/**
 * Component Showcase - Demo all Drawma UI components
 *
 * This file demonstrates all custom UI components in action.
 * Use this as a reference for component usage and styling.
 *
 * To view: Import and render this component in your App.tsx
 */

import { useState } from 'react'
import { GameLayout } from './layout/game-layout'
import { Timer } from './ui/timer'
import { PlayerList } from './ui/player-list'
import { RoomCodeDisplay } from './ui/room-code-display'
import { AnswerCard } from './ui/answer-card'
import { ScoreDisplay } from './ui/score-display'
import { PhaseIndicator } from './ui/phase-indicator'
import { Button } from './ui/button'
import { Card, CardHeader, CardTitle, CardContent } from './ui/card'
import type { Player, Answer, GamePhase } from '@/types'

export function ComponentShowcase() {
  const [phase, setPhase] = useState<GamePhase>('lobby')
  const [timerSeconds, setTimerSeconds] = useState(45)
  const [score, setScore] = useState(1500)
  const [selectedAnswerId, setSelectedAnswerId] = useState<string>()

  // Mock data
  const mockPlayers: Player[] = [
    {
      id: '1',
      name: 'Alice',
      color: '#FF6B6B',
      avatar: '',
      score: 2500,
      isSpectator: false,
      connected: true,
      isHost: true,
    },
    {
      id: '2',
      name: 'Bob',
      color: '#4ECDC4',
      avatar: '',
      score: 2000,
      isSpectator: false,
      connected: true,
      isHost: false,
    },
    {
      id: '3',
      name: 'Charlie',
      color: '#FFE66D',
      avatar: '',
      score: 1500,
      isSpectator: false,
      connected: true,
      isHost: false,
    },
    {
      id: '4',
      name: 'Diana',
      color: '#A8E6CF',
      avatar: '',
      score: 1000,
      isSpectator: false,
      connected: false,
      isHost: false,
    },
  ]

  const mockAnswers: Answer[] = [
    { id: '1', text: 'A happy cat', isCorrect: true },
    { id: '2', text: 'A sad dog', isCorrect: false, submittedBy: '2' },
    { id: '3', text: 'A confused bird', isCorrect: false, submittedBy: '3' },
    { id: '4', text: 'A sleepy elephant', isCorrect: false, submittedBy: '4' },
  ]

  const phases: GamePhase[] = ['lobby', 'drawing', 'submitting', 'guessing', 'recap', 'final']

  const cyclePhase = () => {
    const currentIndex = phases.indexOf(phase)
    const nextIndex = (currentIndex + 1) % phases.length
    setPhase(phases[nextIndex])
  }

  const addScore = () => {
    setScore((prev) => prev + 500)
  }

  const decrementTimer = () => {
    setTimerSeconds((prev) => Math.max(0, prev - 1))
  }

  return (
    <GameLayout
      phase={phase}
      header={
        <div className="flex items-center justify-between w-full gap-4 flex-wrap">
          <h1 className="text-2xl font-display font-bold text-primary">
            Component Showcase
          </h1>
          <div className="flex items-center gap-4">
            <PhaseIndicator phase={phase} />
            <Button onClick={cyclePhase} variant="outline" size="sm">
              Next Phase
            </Button>
          </div>
        </div>
      }
      footer={
        <div className="flex items-center justify-center">
          <p className="text-sm text-muted-foreground">
            Drawma UI Component Library Demo
          </p>
        </div>
      }
    >
      <div className="space-y-8">
        {/* Timer Demo */}
        <Card>
          <CardHeader>
            <CardTitle className="font-display">Timer Component</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-center gap-4">
              <Timer seconds={timerSeconds} totalSeconds={60} warningThreshold={10} />
              <div className="flex flex-col gap-2">
                <Button onClick={decrementTimer} size="sm">
                  -1 Second
                </Button>
                <Button onClick={() => setTimerSeconds(60)} size="sm" variant="outline">
                  Reset
                </Button>
              </div>
            </div>
            <p className="text-sm text-muted-foreground text-center">
              Timer shows warning state (red) when below 10 seconds
            </p>
          </CardContent>
        </Card>

        {/* Room Code Display Demo */}
        <Card>
          <CardHeader>
            <CardTitle className="font-display">Room Code Display</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex justify-center">
              <RoomCodeDisplay roomCode="ABC123" showCopyButton={true} />
            </div>
            <p className="text-sm text-muted-foreground text-center mt-4">
              Click copy button to copy code to clipboard
            </p>
          </CardContent>
        </Card>

        {/* Score Display Demo */}
        <Card>
          <CardHeader>
            <CardTitle className="font-display">Score Display</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-center">
              <ScoreDisplay score={score} delta={500} animate={true} />
            </div>
            <div className="flex justify-center">
              <Button onClick={addScore}>Add 500 Points</Button>
            </div>
            <p className="text-sm text-muted-foreground text-center">
              Score animates with count-up and shows +X indicator
            </p>
          </CardContent>
        </Card>

        {/* Player List Demo */}
        <Card>
          <CardHeader>
            <CardTitle className="font-display">Player List</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <PlayerList
              players={mockPlayers}
              currentDrawerId="2"
              showScores={true}
            />
            <p className="text-sm text-muted-foreground text-center">
              Shows players with avatars, scores, connection status, and special indicators
            </p>
          </CardContent>
        </Card>

        {/* Answer Cards Demo */}
        <Card>
          <CardHeader>
            <CardTitle className="font-display">Answer Cards</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {mockAnswers.map((answer) => (
                <AnswerCard
                  key={answer.id}
                  answer={answer}
                  selected={selectedAnswerId === answer.id}
                  onClick={() => setSelectedAnswerId(answer.id)}
                />
              ))}
            </div>
            <p className="text-sm text-muted-foreground text-center">
              Click cards to select answers. Selected card shows checkmark and gradient
            </p>
          </CardContent>
        </Card>

        {/* Phase Indicators Demo */}
        <Card>
          <CardHeader>
            <CardTitle className="font-display">Phase Indicators</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap items-center justify-center gap-4">
              {phases.map((p) => (
                <PhaseIndicator key={p} phase={p} showLabel={true} />
              ))}
            </div>
            <p className="text-sm text-muted-foreground text-center">
              Each phase has unique icon and color. Icons animate continuously
            </p>
          </CardContent>
        </Card>

        {/* Layout Demo Info */}
        <Card>
          <CardHeader>
            <CardTitle className="font-display">Game Layout</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              This entire page is wrapped in the <code className="bg-muted px-1 py-0.5 rounded">GameLayout</code> component.
              Notice the:
            </p>
            <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1 mt-2">
              <li>Phase-based gradient background (changes with phase button)</li>
              <li>Sticky header with custom content</li>
              <li>Sticky footer with custom content</li>
              <li>Responsive container with max-width</li>
              <li>Smooth transitions between phases</li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </GameLayout>
  )
}
