import type { QuestionType, QuestionChapter } from './question'

export interface TestResult {
    id: string
    user_id: string
    chapter: QuestionChapter
    type: QuestionType
    score: number
    total: number
    answers: Record<string, string>
    time_spent_seconds?: number | null
    completed_at: string
}

export interface SaveTestInput {
    userId: string
    chapter: QuestionChapter
    type: QuestionType
    score: number
    total: number
    answers: Record<string, string>
    timeSpentSeconds?: number
}
