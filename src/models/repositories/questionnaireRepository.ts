import { supabase } from '../../libs/supabaseClient'

export async function saveQuestionnaire(
    userId: string,
    chapter: 'chapter2' | 'chapter7',
    items: Record<string, number>
) {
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

export async function getQuestionnaires(userId: string) {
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
