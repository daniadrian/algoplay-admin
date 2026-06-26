import { supabase } from '../../libs/supabaseClient'
import type { Questionnaire } from '../entities/questionnaire'

export class QuestionnaireRepository {
    public async saveQuestionnaire(
        userId: string,
        chapter: 'chapter2' | 'chapter7',
        items: Record<string, number>,
    ): Promise<Questionnaire | null> {
        const { data, error } = await supabase
            .from('questionnaires')
            .insert({
                user_id: userId,
                chapter,
                ...items,
            })
            .select()
            .single()

        if (error) {
            console.error('Error saving questionnaire:', error)
            return null
        }
        return data
    }

    public async getQuestionnaires(userId: string): Promise<Questionnaire[]> {
        const { data, error } = await supabase
            .from('questionnaires')
            .select('*')
            .eq('user_id', userId)
            .order('created_at', { ascending: false })

        if (error) {
            console.error('Error fetching questionnaires:', error)
            return []
        }
        return data ?? []
    }
}

