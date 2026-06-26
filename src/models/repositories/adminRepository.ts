import { supabase } from '../../libs/supabaseClient'
import type { AdminProfile } from '../../types/admin/adminProfile'
import type { GamificationStats } from '../entities/gamificationStats'
import type { AdminActivityLog } from '../../types/admin/adminActivityLog'
import type { StudentRow } from '../../types/admin/studentRow'
import type { GroupComparison } from '../../types/admin/groupComparison'
import type { ActivityProgress } from '../../types/admin/activityProgress'
import type { StudentTestResult } from '../../types/admin/studentTestResult'
import type { StudentProgress } from '../../types/admin/studentProgress'
import type { StudentQuestionnaire } from '../../types/admin/studentQuestionnaire'
import type { StudentDetail } from '../../types/admin/studentDetail'
import type { AdminTestResult } from '../../types/admin/adminTestResult'
import type { AdminQuestionnaire } from '../../types/admin/adminQuestionnaire'

export class AdminRepository {
    private readonly ADMIN_EMAIL = 'admin@gmail.com'

    public async isAdmin(): Promise<boolean> {
        const { data } = await supabase.auth.getUser()
        return data.user?.email === this.ADMIN_EMAIL
    }

    public async fetchStudentDetail(userId: string): Promise<StudentDetail | null> {
        const [profileRes, statsRes, testRes, questRes, progressRes] = await Promise.all([
            supabase.from('profiles').select('*').eq('id', userId).single(),
            supabase.from('gamification_stats').select('total_xp,level,badges_earned').eq('user_id', userId).single(),
            supabase.from('test_results').select('*').eq('user_id', userId).order('completed_at', { ascending: false }),
            supabase.from('questionnaires').select('*').eq('user_id', userId),
            supabase.from('user_progress').select('*').eq('user_id', userId),
        ])

        if (profileRes.error || !profileRes.data) return null

        return {
            profile: profileRes.data as AdminProfile,
            gamification: statsRes.data ?? null,
            testResults: (testRes.data ?? []) as StudentTestResult[],
            questionnaires: (questRes.data ?? []) as StudentQuestionnaire[],
            progress: (progressRes.data ?? []) as StudentProgress[],
        }
    }

    public async fetchAllTestResults(): Promise<AdminTestResult[]> {
        const { data, error } = await supabase
            .from('test_results')
            .select('*')
            .order('completed_at', { ascending: false })
        if (error) {
            console.error('Error fetching test results:', error)
            return []
        }
        return data ?? []
    }

    public async fetchAllQuestionnaires(): Promise<AdminQuestionnaire[]> {
        const { data, error } = await supabase
            .from('questionnaires')
            .select('*')
            .order('created_at', { ascending: false })
        if (error) {
            console.error('Error fetching questionnaires:', error)
            return []
        }
        return data ?? []
    }

    public async fetchAllProfiles(): Promise<AdminProfile[]> {
        const { data, error } = await supabase
            .from('profiles')
            .select('*')
            .order('created_at', { ascending: true })

        if (error) {
            console.error('Error fetching profiles:', error)
            return []
        }
        return data ?? []
    }

    public async fetchAllGamificationStats(): Promise<GamificationStats[]> {
        const { data, error } = await supabase
            .from('gamification_stats')
            .select('*')

        if (error) {
            console.error('Error fetching gamification stats:', error)
            return []
        }
        return data ?? []
    }

    public async fetchAllActivityLogs(): Promise<AdminActivityLog[]> {
        const { data, error } = await supabase
            .from('activity_logs')
            .select('*')
            .order('created_at', { ascending: false })

        if (error) {
            console.error('Error fetching activity logs:', error)
            return []
        }
        return data ?? []
    }

    public async fetchAdminDashboardData(): Promise<{
        profiles: AdminProfile[]
        stats: GamificationStats[]
        logs: AdminActivityLog[]
        students: StudentRow[]
        activityProgress: ActivityProgress[]
        groupComparison: GroupComparison[]
    }> {
        const [profiles, stats, logs] = await Promise.all([
            this.fetchAllProfiles(),
            this.fetchAllGamificationStats(),
            this.fetchAllActivityLogs(),
        ])

        const statsMap = new Map(stats.map(s => [s.user_id, s]))
        const logsByUser = new Map<string, AdminActivityLog[]>()
        for (const log of logs) {
            const existing = logsByUser.get(log.user_id) ?? []
            existing.push(log)
            logsByUser.set(log.user_id, existing)
        }

        const students: StudentRow[] = profiles
            .filter(p => p.email !== this.ADMIN_EMAIL)
            .map(p => {
                const gamification = statsMap.get(p.id)
                const userLogs = logsByUser.get(p.id) ?? []
                const completedSet = new Set(
                    userLogs.filter(l => l.completed).map(l => l.activity_name)
                )
                const lastLog = userLogs.length > 0 ? userLogs[0].created_at : null

                return {
                    id: p.id,
                    name: p.name,
                    email: p.email,
                    groupType: p.group_type,
                    totalXp: gamification?.total_xp ?? 0,
                    level: gamification?.level ?? 1,
                    badgesEarned: gamification?.badges_earned ?? [],
                    completedActivities: completedSet.size,
                    lastActive: lastLog ?? gamification?.last_activity_date ?? null,
                }
            })

        const activityProgress = this.buildActivityProgress(profiles, logs)
        const groupComparison = this.buildGroupComparison(profiles, stats, logs)

        return { profiles, stats, logs, students, activityProgress, groupComparison }
    }

    private buildActivityProgress(
        profiles: AdminProfile[],
        logs: AdminActivityLog[],
    ): ActivityProgress[] {
        const nonAdminIds = new Set(
            profiles.filter(p => p.email !== this.ADMIN_EMAIL).map(p => p.id)
        )
        const totalStudents = nonAdminIds.size
        const activityMap = new Map<string, AdminActivityLog[]>()

        for (const log of logs) {
            if (!nonAdminIds.has(log.user_id)) continue
            const existing = activityMap.get(log.activity_name) ?? []
            existing.push(log)
            activityMap.set(log.activity_name, existing)
        }

        return Array.from(activityMap.entries()).map(([name, actLogs]) => {
            const completedUsers = new Set(
                actLogs.filter(l => l.completed).map(l => l.user_id)
            )
            const totalTime = actLogs.reduce((s, l) => s + l.time_spent_seconds, 0)
            const totalAttempts = actLogs.reduce((s, l) => s + l.attempt_count, 0)
            const totalScore = actLogs.reduce((s, l) => s + (l.score ?? 0), 0)

            return {
                activityName: name,
                totalStudents,
                completedCount: completedUsers.size,
                avgTime: actLogs.length > 0 ? Math.round(totalTime / actLogs.length) : 0,
                avgAttempts: actLogs.length > 0 ? +(totalAttempts / actLogs.length).toFixed(1) : 0,
                avgScore: actLogs.length > 0 ? Math.round(totalScore / actLogs.length) : 0,
            }
        })
    }

    private buildGroupComparison(
        profiles: AdminProfile[],
        stats: GamificationStats[],
        logs: AdminActivityLog[],
    ): GroupComparison[] {
        const groups: ('A' | 'B')[] = ['A', 'B']
        const statsMap = new Map(stats.map(s => [s.user_id, s]))

        return groups.map(group => {
            const groupProfiles = profiles.filter(
                p => p.group_type === group && p.email !== this.ADMIN_EMAIL
            )
            const groupIds = new Set(groupProfiles.map(p => p.id))
            const groupLogs = logs.filter(l => groupIds.has(l.user_id))
            const groupStats = groupProfiles
                .map(p => statsMap.get(p.id))
                .filter(Boolean) as GamificationStats[]

            const totalXp = groupStats.reduce((s, g) => s + g.total_xp, 0)
            const totalTime = groupLogs.reduce((s, l) => s + l.time_spent_seconds, 0)
            const totalAttempts = groupLogs.reduce((s, l) => s + l.attempt_count, 0)
            const completedLogs = groupLogs.filter(l => l.completed)

            const count = groupProfiles.length

            return {
                group,
                studentCount: count,
                avgXp: count > 0 ? Math.round(totalXp / count) : 0,
                avgTimePerActivity: groupLogs.length > 0
                    ? Math.round(totalTime / groupLogs.length)
                    : 0,
                avgAttempts: groupLogs.length > 0
                    ? +(totalAttempts / groupLogs.length).toFixed(1)
                    : 0,
                totalCompleted: completedLogs.length,
            }
        })
    }
}

