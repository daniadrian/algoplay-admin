export interface StudentProgress {
    chapter_id: string
    status: 'locked' | 'unlocked' | 'completed'
    time_spent_seconds: number
}
