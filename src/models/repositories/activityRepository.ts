import { supabase } from '../../libs/supabaseClient'

export class ActivityRepository {
    public async logActivity(
        userId: string,
        activityName: string,
        timeSpentSeconds: number,
        attemptCount: number,
        score?: number,
        completed?: boolean,
    ) {
        const { data, error } = await supabase
            .from('activity_logs')
            .insert({
                user_id: userId,
                activity_name: activityName,
                time_spent_seconds: timeSpentSeconds,
                attempt_count: attemptCount,
                ...(score !== undefined && { score }),
                completed: completed ?? false,
            })

        if (error) {
            console.error('Error logging activity:', error)
            return null
        }
        return data
    }

    public async getCompletedActivities(userId: string): Promise<Set<string>> {
        const { data, error } = await supabase
            .from('activity_logs')
            .select('activity_name')
            .eq('user_id', userId)
            .eq('completed', true)
        if (error || !data) return new Set()
        return new Set(data.map(r => r.activity_name as string))
    }
}

