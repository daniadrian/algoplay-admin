import type { BeadColor } from './beadItem'

export interface PatternLevel {
    id: number
    pattern: BeadColor[]
    missingIndex: number
    difficulty: 'easy' | 'medium' | 'hard'
    xpReward: number
}
