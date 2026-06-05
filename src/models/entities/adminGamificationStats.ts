export interface AdminGamificationStats {
    user_id: string
    total_xp: number
    level: number
    badges_earned: string[]
    achievements: Record<string, unknown>
    streak_days: number
    last_activity_date: string | null
    updated_at: string
}
