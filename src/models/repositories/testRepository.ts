import { supabase } from '../../libs/supabaseClient'
import type { QuestionType, QuestionChapter } from '../../types/questionTypes'
import type { TestResult } from '../entities/testResult'
import type { SaveTestInput } from '../../types/inputs/testInput'

export class TestRepository {
    public async saveTestResult(input: SaveTestInput): Promise<TestResult | null> {
        const row: Record<string, unknown> = {
            user_id: input.userId,
            chapter: input.chapter,
            type: input.type,
            score: input.score,
            total: input.total,
            answers: input.answers,
        }
        if (input.timeSpentSeconds !== undefined) {
            row.time_spent_seconds = input.timeSpentSeconds
        }

        let { data, error } = await supabase
            .from('test_results')
            .insert(row)
            .select()
            .single()

        if (
            error &&
            input.timeSpentSeconds !== undefined &&
            (error.code === 'PGRST204' || String(error.message).includes('time_spent_seconds'))
        ) {
            const { user_id, chapter, type, score, total, answers } = row
            const retry = await supabase
                .from('test_results')
                .insert({ user_id, chapter, type, score, total, answers })
                .select()
                .single()
            data = retry.data
            error = retry.error
            if (!error) {
                console.warn(
                    '[saveTestResult] Kolom time_spent_seconds belum ada. Jalankan migrasi: supabase/migrations/20250327120000_add_time_spent_to_test_results.sql'
                )
            }
        }

        if (error) {
            console.error('Error saving test result:', error)
            return null
        }
        return data as TestResult
    }

    public async fetchMyTestResults(userId: string): Promise<TestResult[]> {
        const { data, error } = await supabase
            .from('test_results')
            .select('*')
            .eq('user_id', userId)
            .order('completed_at', { ascending: false })

        if (error) {
            console.error('Error fetching test results:', error)
            return []
        }
        return data ?? []
    }

    public async fetchLastTestResult(
        userId: string,
        chapter: QuestionChapter,
        type: QuestionType,
    ): Promise<TestResult | null> {
        const { data, error } = await supabase
            .from('test_results')
            .select('*')
            .eq('user_id', userId)
            .eq('chapter', chapter)
            .eq('type', type)
            .order('completed_at', { ascending: false })
            .limit(1)
            .maybeSingle()

        if (error) {
            console.error('Error fetching last test result:', error)
            return null
        }
        return data
    }

    public async fetchAllTestResults(): Promise<TestResult[]> {
        const { data, error } = await supabase
            .from('test_results')
            .select('*')
            .order('completed_at', { ascending: false })

        if (error) {
            console.error('Error fetching all test results:', error)
            return []
        }
        return data ?? []
    }
}

