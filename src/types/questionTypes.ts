export type QuestionType = 'pretest' | 'posttest'
export type QuestionChapter = 'chapter2' | 'chapter7'

export interface QuestionOption {
    label: 'A' | 'B' | 'C' | 'D'
    text: string
}
