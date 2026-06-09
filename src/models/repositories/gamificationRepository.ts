import { supabase } from '../../libs/supabaseClient'

export class GamificationRepository {
    public async updateGamificationStats(
        userId: string,
        totalXp: number,
        level: number,
        badgesEarned: string[],
    ) {
        const { data, error } = await supabase
            .from('gamification_stats')
            .upsert({
                user_id: userId,
                total_xp: totalXp,
                level: level,
                badges_earned: badgesEarned,
            })

        if (error) {
            console.error('Error updating gamification stats:', error)
            return null
        }
        return data
    }
}

