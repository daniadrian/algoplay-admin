export interface ActivityLog {
    id?: string
    userId: string
    activityName: string
    timeSpentSeconds: number
    attemptCount: number
    score?: number
    completed?: boolean
    createdAt?: string
}
