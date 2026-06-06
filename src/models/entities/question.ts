import type { QuestionType, QuestionChapter, QuestionOption } from '../../types/questionTypes'

export interface Question {
    id: string
    question_text: string
    options: QuestionOption[]
    correct_answer: 'A' | 'B' | 'C' | 'D'
    type: QuestionType
    chapter: QuestionChapter
    order_index: number
    created_at: string
    updated_at: string
}
