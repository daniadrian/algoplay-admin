export interface StudentTestResult {
    id: string
    chapter: string
    type: 'pretest' | 'posttest'
    score: number
    total: number
    time_spent_seconds?: number | null
    completed_at: string
}
