export interface UserProgress {
    id?: string
    user_id: string
    chapter_id: string
    status: 'locked' | 'unlocked' | 'completed'
    time_spent_seconds: number
    created_at?: string
    updated_at?: string
}
