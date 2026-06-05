export type QuestionType = 'pretest' | 'posttest'
export type QuestionChapter = 'chapter2' | 'chapter7'

export interface QuestionOption {
    label: 'A' | 'B' | 'C' | 'D'
    text: string
}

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

export type QuestionInput = Omit<Question, 'id' | 'created_at' | 'updated_at'>
