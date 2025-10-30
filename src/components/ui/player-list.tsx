import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import { Avatar, AvatarFallback, AvatarImage } from './avatar'
import { Badge } from './badge'
import { Crown, Pencil } from 'lucide-react'
import type { Player } from '@/types'

export interface PlayerListProps {
  /** Array of players to display */
  players: Player[]
  /** ID of the current drawer (optional, highlights this player) */
  currentDrawerId?: string
  /** Whether to show player scores (default: true) */
  showScores?: boolean
  /** Additional CSS classes */
  className?: string
}

export function PlayerList({
  players,
  currentDrawerId,
  showScores = true,
  className,
}: PlayerListProps) {
  // Find the leading player(s) by highest score
  const maxScore = Math.max(...players.map((p) => p.score), 0)
  const leadingPlayerIds = new Set(
    players.filter((p) => p.score === maxScore && maxScore > 0).map((p) => p.id)
  )

  return (
    <div
      className={cn(
        'grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-4',
        className
      )}
    >
      {players.map((player, index) => {
        const isDrawer = currentDrawerId === player.id
        const isLeading = leadingPlayerIds.has(player.id)
        const isSpectator = player.isSpectator

        return (
          <motion.div
            key={player.id}
            data-testid="player-card"
            data-player-name={player.name}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3, delay: index * 0.05 }}
            className="flex flex-col items-center gap-2"
          >
            {/* Avatar with status indicators */}
            <div className="relative">
              <motion.div
                className={cn(
                  'rounded-full p-1 transition-all duration-300',
                  isDrawer && 'bg-gradient-to-br from-primary to-accent shadow-lg ring-4 ring-primary/30',
                  !isDrawer && 'bg-gradient-to-br from-muted to-background'
                )}
                animate={
                  isDrawer
                    ? {
                        scale: [1, 1.05, 1],
                        rotate: [0, 2, -2, 0],
                      }
                    : { scale: 1, rotate: 0 }
                }
                transition={{
                  duration: 2,
                  repeat: isDrawer ? Infinity : 0,
                  repeatType: 'loop',
                }}
              >
                <Avatar className="w-16 h-16 md:w-20 md:h-20 border-2 border-white">
                  <AvatarImage src={player.avatar} alt={player.name} />
                  <AvatarFallback
                    data-testid="player-color"
                    className="text-xl font-display font-bold"
                    style={{ backgroundColor: player.color }}
                  >
                    {player.name.slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
              </motion.div>

              {/* Connection status indicator */}
              <div
                className={cn(
                  'absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white',
                  player.connected ? 'bg-green-500' : 'bg-gray-400'
                )}
                title={player.connected ? 'Online' : 'Offline'}
              />

              {/* Drawer indicator */}
              {isDrawer && (
                <motion.div
                  className="absolute -top-2 -right-2 bg-primary text-primary-foreground rounded-full p-1.5 shadow-lg"
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                >
                  <Pencil className="w-3 h-3" />
                </motion.div>
              )}

              {/* Leading player crown */}
              {isLeading && !isSpectator && (
                <motion.div
                  className="absolute -top-3 left-1/2 -translate-x-1/2"
                  initial={{ y: -10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                >
                  <Crown className="w-5 h-5 text-yellow-500 fill-yellow-400 drop-shadow-lg" />
                </motion.div>
              )}
            </div>

            {/* Player name */}
            <div className="flex flex-col items-center gap-1 min-w-0 w-full">
              <p
                className={cn(
                  'text-sm font-display font-medium truncate max-w-full px-1 text-center',
                  isDrawer && 'text-primary font-bold',
                  isSpectator && 'text-muted-foreground'
                )}
                title={player.name}
              >
                {player.name}
              </p>

              {/* Score badge */}
              {showScores && !isSpectator && (
                <Badge
                  variant={isLeading ? 'default' : 'secondary'}
                  className={cn(
                    'text-xs font-bold tabular-nums min-w-[44px] justify-center',
                    isLeading && 'bg-gradient-to-r from-yellow-400 to-orange-400 text-white'
                  )}
                >
                  {player.score}
                </Badge>
              )}

              {/* Spectator badge */}
              {isSpectator && (
                <Badge variant="outline" className="text-xs">
                  Spectator
                </Badge>
              )}

              {/* Host indicator */}
              {player.isHost && (
                <Badge
                  data-testid="host-badge"
                  variant="outline"
                  className="text-xs border-primary text-primary"
                >
                  Host
                </Badge>
              )}
            </div>
          </motion.div>
        )
      })}
    </div>
  )
}
