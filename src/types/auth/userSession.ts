export interface UserSession {
    id: string
    name: string
    email: string
    className?: string
    groupType: 'A' | 'B'
    xp: number
    level: number
    badges: string[]
}
