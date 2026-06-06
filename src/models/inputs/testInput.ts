import type { QuestionType, QuestionChapter } from '../types/questionTypes'

export interface SaveTestInput {
    userId: string
    chapter: QuestionChapter
    type: QuestionType
    score: number
    total: number
    answers: Record<string, string>
    timeSpentSeconds?: number
}
