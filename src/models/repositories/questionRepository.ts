import { supabase } from '../../libs/supabaseClient'
import type { QuestionType, QuestionChapter } from '../../types/questionTypes'
import type { Question } from '../entities/question'
import type { QuestionInput } from '../../types/inputs/questionInput'

export class QuestionRepository {
    public async fetchQuestions(filters?: {
        type?: QuestionType
        chapter?: QuestionChapter
    }): Promise<Question[]> {
        let query = supabase
            .from('questions')
            .select('*')
            .order('chapter', { ascending: true })
            .order('type', { ascending: true })
            .order('order_index', { ascending: true })

        if (filters?.type) query = query.eq('type', filters.type)
        if (filters?.chapter) query = query.eq('chapter', filters.chapter)

        const { data, error } = await query
        if (error) {
            console.error('Error fetching questions:', error)
            return []
        }
        return data ?? []
    }

    public async createQuestion(input: QuestionInput): Promise<Question | null> {
        const { data, error } = await supabase
            .from('questions')
            .insert(input)
            .select()
            .single()

        if (error) {
            console.error('Error creating question:', error)
            return null
        }
        return data
    }

    public async updateQuestion(
        id: string,
        input: Partial<QuestionInput>,
    ): Promise<Question | null> {
        const { data, error } = await supabase
            .from('questions')
            .update(input)
            .eq('id', id)
            .select()
            .single()

        if (error) {
            console.error('Error updating question:', error)
            return null
        }
        return data
    }

    public async deleteQuestion(id: string): Promise<boolean> {
        const { error } = await supabase.from('questions').delete().eq('id', id)
        if (error) {
            console.error('Error deleting question:', error)
            return false
        }
        return true
    }

    public async reorderQuestions(
        updates: { id: string; order_index: number }[],
    ): Promise<boolean> {
        const promises = updates.map(({ id, order_index }) =>
            supabase.from('questions').update({ order_index }).eq('id', id),
        )
        const results = await Promise.all(promises)
        return results.every(r => !r.error)
    }
}

