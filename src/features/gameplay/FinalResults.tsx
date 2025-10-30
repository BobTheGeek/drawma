/**
 * Final Results Screen
 *
 * Features:
 * - Winner celebration with trophy icon
 * - Winner's avatar display
 * - Confetti animation
 * - Final leaderboard (all players ranked)
 * - Play Again button (creates new game with same settings)
 * - Leave Game button (returns to landing page)
 */

import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import Confetti from 'react-confetti'
import { useWindowSize } from 'usehooks-ts'
import { GameLayout } from '@/components/layout/GameLayout'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { usePlayerStore } from '@/stores/playerStore'
import { useGameStore } from '@/stores/gameStore'
import { Trophy, Medal, Home, RotateCcw, Crown, Star } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useSounds } from '@/hooks/useSounds'

export interface FinalResultsProps {
  /** Callback to return to landing page */
  onLeaveGame: () => void
  /** Callback to start a new game */
  onPlayAgain?: () => void
}

export function FinalResults({ onLeaveGame, onPlayAgain }: FinalResultsProps) {
  const { width, height } = useWindowSize()
  const { playSound } = useSounds()
  const hasPlayedCelebration = useRef(false)

  const getLeaderboard = usePlayerStore((state) => state.getLeaderboard)
  const reset = useGameStore((state) => state.reset)

  const leaderboard = getLeaderboard()
  const winner = leaderboard[0]
  const runnerUp = leaderboard[1]
  const thirdPlace = leaderboard[2]

  /**
   * Play winner celebration sound on mount
   */
  useEffect(() => {
    if (!hasPlayedCelebration.current) {
      playSound('winner-celebration')
      hasPlayedCelebration.current = true
    }
  }, [playSound])

  /**
   * Handle Play Again button
   */
  const handlePlayAgain = () => {
    if (onPlayAgain) {
      onPlayAgain()
    } else {
      // Default: reset stores and go back to lobby
      reset()
      // TODO: Create new game with same players
    }
  }

  /**
   * Handle Leave Game button
   */
  const handleLeaveGame = () => {
    reset()
    onLeaveGame()
  }

  return (
    <GameLayout centerContent maxWidth="2xl">
      {/* Confetti */}
      {winner && (
        <Confetti
          width={width}
          height={height}
          recycle={true}
          numberOfPieces={300}
          gravity={0.2}
        />
      )}

      <div className="w-full space-y-8">
        {/* Winner Celebration */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8, y: -50 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 200, damping: 15 }}
          className="text-center space-y-6"
        >
          {/* Trophy Icon */}
          <motion.div
            animate={{
              rotate: [0, -10, 10, -10, 10, 0],
              scale: [1, 1.1, 1],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              repeatDelay: 3,
            }}
          >
            <Trophy className="w-24 h-24 md:w-32 md:h-32 text-yellow-500 fill-yellow-400 mx-auto drop-shadow-2xl" />
          </motion.div>

          {/* Winner Title */}
          <div className="space-y-2">
            <h1 className="text-5xl md:text-7xl font-bold font-display text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 via-orange-400 to-yellow-500 animate-bounce-slow">
              {winner?.name} Wins!
            </h1>
            <p className="text-2xl md:text-3xl text-gray-700 font-display">
              Congratulations! 🎉
            </p>
          </div>

          {/* Winner Avatar and Score */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex items-center justify-center gap-6"
          >
            <div className="relative">
              <motion.div
                animate={{
                  scale: [1, 1.05, 1],
                  rotate: [0, 5, -5, 0],
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                }}
              >
                <Avatar className="w-32 h-32 md:w-40 md:h-40 border-8 border-yellow-400 shadow-2xl">
                  <AvatarImage src={winner?.avatar} alt={winner?.name} />
                  <AvatarFallback
                    className="text-5xl font-display font-bold"
                    style={{ backgroundColor: winner?.color }}
                  >
                    {winner?.name?.slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
              </motion.div>

              <motion.div
                className="absolute -top-4 -right-4"
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ delay: 0.5, type: 'spring' }}
              >
                <Crown className="w-12 h-12 text-yellow-500 fill-yellow-400 drop-shadow-lg" />
              </motion.div>
            </div>

            <Badge className="text-4xl md:text-5xl font-display font-bold px-8 py-4 bg-gradient-to-r from-yellow-400 to-orange-400 text-white shadow-xl">
              {winner?.score}
            </Badge>
          </motion.div>
        </motion.div>

        {/* Podium - Top 3 */}
        {leaderboard.length >= 2 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <Card className="p-6 bg-white/90 backdrop-blur-sm shadow-2xl">
              <div className="grid grid-cols-3 gap-4 max-w-2xl mx-auto">
                {/* 2nd Place */}
                {runnerUp && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 }}
                    className="flex flex-col items-center gap-3 p-4 bg-gradient-to-b from-gray-200 to-gray-300 rounded-lg"
                  >
                    <Medal className="w-8 h-8 text-gray-500" />
                    <Avatar className="w-16 h-16 md:w-20 md:h-20 border-4 border-gray-400">
                      <AvatarImage src={runnerUp.avatar} alt={runnerUp.name} />
                      <AvatarFallback style={{ backgroundColor: runnerUp.color }}>
                        {runnerUp.name.slice(0, 2)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="text-center">
                      <p className="font-display font-bold text-sm truncate max-w-full">
                        {runnerUp.name}
                      </p>
                      <Badge variant="secondary" className="mt-1 font-bold">
                        {runnerUp.score}
                      </Badge>
                    </div>
                    <span className="text-2xl font-display font-bold text-gray-600">2nd</span>
                  </motion.div>
                )}

                {/* 1st Place (Winner) - Elevated */}
                <motion.div
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                  className="flex flex-col items-center gap-3 p-4 bg-gradient-to-b from-yellow-200 to-yellow-300 rounded-lg -mt-4"
                >
                  <Trophy className="w-10 h-10 text-yellow-600 fill-yellow-500" />
                  <Avatar className="w-20 h-20 md:w-24 md:h-24 border-4 border-yellow-500">
                    <AvatarImage src={winner?.avatar} alt={winner?.name} />
                    <AvatarFallback style={{ backgroundColor: winner?.color }}>
                      {winner?.name?.slice(0, 2)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="text-center">
                    <p className="font-display font-bold truncate max-w-full">
                      {winner?.name}
                    </p>
                    <Badge className="mt-1 font-bold bg-yellow-600">
                      {winner?.score}
                    </Badge>
                  </div>
                  <span className="text-3xl font-display font-bold text-yellow-700">1st</span>
                </motion.div>

                {/* 3rd Place */}
                {thirdPlace && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.7 }}
                    className="flex flex-col items-center gap-3 p-4 bg-gradient-to-b from-orange-200 to-orange-300 rounded-lg"
                  >
                    <Star className="w-8 h-8 text-orange-600 fill-orange-500" />
                    <Avatar className="w-16 h-16 md:w-20 md:h-20 border-4 border-orange-400">
                      <AvatarImage src={thirdPlace.avatar} alt={thirdPlace.name} />
                      <AvatarFallback style={{ backgroundColor: thirdPlace.color }}>
                        {thirdPlace.name.slice(0, 2)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="text-center">
                      <p className="font-display font-bold text-sm truncate max-w-full">
                        {thirdPlace.name}
                      </p>
                      <Badge variant="secondary" className="mt-1 font-bold">
                        {thirdPlace.score}
                      </Badge>
                    </div>
                    <span className="text-2xl font-display font-bold text-orange-600">3rd</span>
                  </motion.div>
                )}
              </div>
            </Card>
          </motion.div>
        )}

        {/* Full Leaderboard */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
        >
          <Card className="p-6 bg-white/90 backdrop-blur-sm shadow-xl">
            <div className="space-y-4">
              <h2 className="text-2xl font-display font-bold text-center">
                Final Standings
              </h2>

              <div className="space-y-2 max-h-[400px] overflow-y-auto">
                {leaderboard.map((player, index) => (
                  <motion.div
                    key={player.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.9 + index * 0.03 }}
                    className={cn(
                      'flex items-center gap-3 p-3 rounded-lg',
                      index < 3 && 'bg-gradient-to-r from-primary/10 to-accent/10',
                      index >= 3 && 'bg-muted/50'
                    )}
                  >
                    {/* Rank */}
                    <div className="flex items-center justify-center w-10 h-10 rounded-full bg-white shadow">
                      <span className="text-lg font-display font-bold">
                        {index + 1}
                      </span>
                    </div>

                    {/* Avatar */}
                    <Avatar className="w-12 h-12 border-2 border-white">
                      <AvatarImage src={player.avatar} alt={player.name} />
                      <AvatarFallback style={{ backgroundColor: player.color }}>
                        {player.name.slice(0, 2)}
                      </AvatarFallback>
                    </Avatar>

                    {/* Name */}
                    <div className="flex-1 min-w-0">
                      <p className="font-display font-semibold truncate">
                        {player.name}
                      </p>
                    </div>

                    {/* Score */}
                    <Badge
                      variant={index < 3 ? 'default' : 'secondary'}
                      className="text-lg font-display font-bold px-4 py-1"
                    >
                      {player.score}
                    </Badge>
                  </motion.div>
                ))}
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1 }}
          className="grid md:grid-cols-2 gap-4"
        >
          <Button
            size="lg"
            variant="outline"
            className="h-14 text-lg font-display"
            onClick={handleLeaveGame}
          >
            <Home className="w-5 h-5 mr-2" />
            Leave Game
          </Button>

          <Button
            size="lg"
            className="h-14 text-lg font-display"
            onClick={handlePlayAgain}
          >
            <RotateCcw className="w-5 h-5 mr-2" />
            Play Again
          </Button>
        </motion.div>

        {/* Thanks for Playing */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2 }}
          className="text-center text-gray-600"
        >
          <p className="text-lg font-display">Thanks for playing Drawma!</p>
          <p className="text-sm text-muted-foreground">Share your room code to play with friends again.</p>
        </motion.div>
      </div>
    </GameLayout>
  )
}
