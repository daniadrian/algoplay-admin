export interface AdminTestResult {
    id: string
    user_id: string
    chapter: string
    type: 'pretest' | 'posttest'
    score: number
    total: number
    time_spent_seconds?: number | null
    answers?: Record<string, string> | null
    completed_at: string
}
