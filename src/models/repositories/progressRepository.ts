import { supabase } from '../../libs/supabaseClient'
import type { UserProgress } from '../entities/userProgress'

export class ProgressRepository {
    public async getUserProgress(userId: string): Promise<UserProgress[]> {
        const { data, error } = await supabase
            .from('user_progress')
            .select('*')
            .eq('user_id', userId)

        if (error) {
            console.error('Error fetching user progress:', error)
            return []
        }
        return data ?? []
    }

    public async upsertUserProgress(
        userId: string,
        chapterId: string,
        status: 'locked' | 'unlocked' | 'completed',
        timeSpentSeconds?: number,
    ): Promise<UserProgress | null> {
        const payload: Record<string, unknown> = {
            user_id: userId,
            chapter_id: chapterId,
            status,
        }
        if (timeSpentSeconds !== undefined) {
            payload.time_spent_seconds = timeSpentSeconds
        }

        const { data, error } = await supabase
            .from('user_progress')
            .upsert(payload, { onConflict: 'user_id,chapter_id' })
            .select()
            .single()

        if (error) {
            console.error('Error upserting user progress:', error)
            return null
        }
        return data
    }

    public async initializeUserProgress(userId: string): Promise<boolean> {
        const chapters = [
            { chapter_id: 'pretest_chapter2', status: 'unlocked' },
            { chapter_id: 'chapter2', status: 'locked' },
            { chapter_id: 'posttest_chapter2', status: 'locked' },
            { chapter_id: 'questionnaire_chapter2', status: 'locked' },
            { chapter_id: 'pretest_chapter7', status: 'locked' },
            { chapter_id: 'chapter7', status: 'locked' },
            { chapter_id: 'posttest_chapter7', status: 'locked' },
            { chapter_id: 'questionnaire_chapter7', status: 'locked' },
        ]

        const rows = chapters.map(c => ({
            user_id: userId,
            chapter_id: c.chapter_id,
            status: c.status,
            time_spent_seconds: 0,
        }))

        const { error } = await supabase
            .from('user_progress')
            .upsert(rows, { onConflict: 'user_id,chapter_id' })

        if (error) {
            console.error('Error initializing user progress:', error)
            return false
        }
        return true
    }
}

