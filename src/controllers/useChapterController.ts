import { supabase } from '../libs/supabaseClient'
import { ActivityRepository } from '../models/repositories/activityRepository'
import { ProgressRepository } from '../models/repositories/progressRepository'

export function useChapterController() {
    const activityRepository = new ActivityRepository()
    const progressRepository = new ProgressRepository()

    async function completeChapter2(timeSpent: number): Promise<void> {
        const { data } = await supabase.auth.getSession()
        const uid = data.session?.user?.id
        if (!uid) return
        await progressRepository.upsertUserProgress(uid, 'chapter2', 'completed', timeSpent)
        await progressRepository.upsertUserProgress(uid, 'posttest_chapter2', 'unlocked')
    }

    async function submitAPActivity(activityId: string, timeSpent: number, score: number): Promise<void> {
        const { data } = await supabase.auth.getSession()
        const uid = data.session?.user?.id
        if (!uid) return
        await activityRepository.logActivity({
            userId: uid,
            activityName: activityId.toUpperCase(),
            timeSpentSeconds: timeSpent,
            attemptCount: 1,
            score,
            completed: true,
        })
        await progressRepository.upsertUserProgress(uid, 'chapter7', 'completed')
        await progressRepository.upsertUserProgress(uid, 'posttest_chapter7', 'unlocked')
    }

    async function submitRobotActivity(activityId: string, timeSpent: number, score: number): Promise<void> {
        const { data } = await supabase.auth.getSession()
        const uid = data.session?.user?.id
        if (!uid) return
        await activityRepository.logActivity({
            userId: uid,
            activityName: activityId.toUpperCase(),
            timeSpentSeconds: timeSpent,
            attemptCount: 1,
            score,
            completed: true,
        })
    }

    return { completeChapter2, submitAPActivity, submitRobotActivity }
}
