export interface StudentRow {
    id: string
    name: string
    email: string | null
    groupType: 'A' | 'B'
    totalXp: number
    level: number
    badgesEarned: string[]
    completedActivities: number
    lastActive: string | null
}
