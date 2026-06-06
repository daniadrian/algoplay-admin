import type { Question } from '../entities/question'

export type QuestionInput = Omit<Question, 'id' | 'created_at' | 'updated_at'>
