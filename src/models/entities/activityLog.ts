export interface ActivityLog {
    id?: string
    userId: string
    activityName: string
    timeSpentSeconds: number
    attemptCount: number
    createdAt?: string
}
