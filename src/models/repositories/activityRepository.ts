import { supabase } from '../../libs/supabaseClient'
import { ActivityLog } from '../entities/activityLog'

export class ActivityRepository {
    public async logActivity(log: ActivityLog): Promise<null> {
        const { data, error } = await supabase
            .from('activity_logs')
            .insert({
                user_id: log.userId,
                activity_name: log.activityName,
                time_spent_seconds: log.timeSpentSeconds,
                attempt_count: log.attemptCount,
                ...(log.score !== undefined && { score: log.score }),
                completed: log.completed ?? false,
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

