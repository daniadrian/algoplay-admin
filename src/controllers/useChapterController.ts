import { supabase } from '../libs/supabaseClient'
import { logActivity } from '../models/repositories/activityRepository'
import { upsertUserProgress } from '../models/repositories/progressRepository'

export function useChapterController() {
    async function completeChapter2(timeSpent: number): Promise<void> {
        const { data } = await supabase.auth.getSession()
        const uid = data.session?.user?.id
        if (!uid) return
        await upsertUserProgress(uid, 'chapter2', 'completed', timeSpent)
        await upsertUserProgress(uid, 'posttest_chapter2', 'unlocked')
    }

    async function submitAPActivity(activityId: string, timeSpent: number, score: number): Promise<void> {
        const { data } = await supabase.auth.getSession()
        const uid = data.session?.user?.id
        if (!uid) return
        await logActivity(uid, activityId.toUpperCase(), timeSpent, 1, score, true)
        await upsertUserProgress(uid, 'chapter7', 'completed')
        await upsertUserProgress(uid, 'posttest_chapter7', 'unlocked')
    }

    async function submitRobotActivity(activityId: string, timeSpent: number, score: number): Promise<void> {
        const { data } = await supabase.auth.getSession()
        const uid = data.session?.user?.id
        if (!uid) return
        await logActivity(uid, activityId.toUpperCase(), timeSpent, 1, score, true)
    }

    return { completeChapter2, submitAPActivity, submitRobotActivity }
}
