import type { AdminProfile } from './adminProfile'
import type { StudentTestResult } from './studentTestResult'
import type { StudentProgress } from './studentProgress'
import type { StudentQuestionnaire } from './studentQuestionnaire'

export interface StudentDetail {
    profile: AdminProfile
    gamification: { total_xp: number; level: number; badges_earned: string[] } | null
    testResults: StudentTestResult[]
    questionnaires: StudentQuestionnaire[]
    progress: StudentProgress[]
}
