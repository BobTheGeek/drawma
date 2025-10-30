import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Generate a random 6-character room code
export function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789' // Remove ambiguous characters
  let code = ''
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return code
}

// Get a random color from the player color palette
const PLAYER_COLORS = [
  '#FF6B6B', // Red
  '#4ECDC4', // Teal
  '#FFE66D', // Yellow
  '#A8E6CF', // Mint
  '#FF8B94', // Pink
  '#C7CEEA', // Lavender
  '#FFDAC1', // Peach
  '#B4F8C8', // Light Green
  '#FBE7C6', // Cream
  '#A0E7E5', // Cyan
  '#FFAEBC', // Rose
  '#B4A7D6', // Purple
  '#95E1D3', // Aqua
  '#F38181', // Coral
  '#AA96DA', // Violet
  '#FCBAD3', // Light Pink
  '#FFFFD2', // Light Yellow
  '#A8D8EA', // Sky Blue
  '#FFD3B6', // Apricot
  '#DCD6F7', // Periwinkle
  '#F6A6B2', // Salmon
  '#B9FBC0', // Pale Green
  '#FDE2E4', // Blush
  '#BAD7F2', // Powder Blue
  '#F9D5D3', // Dusty Rose
  '#C3AED6', // Lilac
  '#FFE5D9', // Linen
  '#C2F0FC', // Baby Blue
  '#FFF8E1', // Champagne
  '#D5AAFF', // Mauve
]

export function getRandomColor(usedColors: string[] = []): string {
  const availableColors = PLAYER_COLORS.filter(color => !usedColors.includes(color))
  if (availableColors.length === 0) {
    // If all colors are used, return a random one anyway
    return PLAYER_COLORS[Math.floor(Math.random() * PLAYER_COLORS.length)]
  }
  return availableColors[Math.floor(Math.random() * availableColors.length)]
}

// Format time in MM:SS format
export function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

// Shuffle array (Fisher-Yates algorithm)
export function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled
}
