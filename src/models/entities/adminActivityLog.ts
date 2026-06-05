export interface AdminActivityLog {
    id: string
    user_id: string
    activity_name: string
    time_spent_seconds: number
    attempt_count: number
    score: number
    completed: boolean
    metadata: Record<string, unknown>
    created_at: string
}
