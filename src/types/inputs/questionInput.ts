import type { Question } from '../entities/question'
import type { QuestionType, QuestionChapter } from '../questionTypes'

export type QuestionInput = Omit<Question, 'id' | 'created_at' | 'updated_at'>

export function emptyQuestionInput(
    type: QuestionType = 'pretest',
    chapter: QuestionChapter = 'chapter2',
    orderIndex = 0,
): QuestionInput {
    return {
        question_text: '',
        options: [
            { label: 'A', text: '' },
            { label: 'B', text: '' },
            { label: 'C', text: '' },
            { label: 'D', text: '' },
        ],
        correct_answer: 'A',
        type,
        chapter,
        order_index: orderIndex,
    }
}
