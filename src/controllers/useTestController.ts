import { useState, useEffect } from 'react'
import { supabase } from '../libs/supabaseClient'
import { QuestionRepository } from '../models/repositories/questionRepository'
import { TestRepository } from '../models/repositories/testRepository'
import { ProgressRepository } from '../models/repositories/progressRepository'
import type { Question } from '../models/entities/question'
import type { QuestionType, QuestionChapter } from '../types/questionTypes'

interface SubmitTestInput {
    answers: Record<string, string>
    timeSpentSeconds: number
}

export function useTestController(type: QuestionType, chapter: QuestionChapter) {
    const questionRepository = new QuestionRepository()
    const testRepository = new TestRepository()
    const progressRepository = new ProgressRepository()
    const [questions, setQuestions] = useState<Question[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [isEmpty, setIsEmpty] = useState(false)
    const [isSubmitting, setIsSubmitting] = useState(false)

    useEffect(() => { loadQuestions() }, [type, chapter])

    async function loadQuestions() {
        setIsLoading(true)
        setIsEmpty(false)
        const data = await questionRepository.fetchQuestions({ type, chapter })
        if (data.length === 0) {
            setIsEmpty(true)
        } else {
            setQuestions(data)
        }
        setIsLoading(false)
    }

    async function submitTest(input: SubmitTestInput): Promise<number> {
        setIsSubmitting(true)
        const { data } = await supabase.auth.getSession()
        const userId = data.session?.user?.id

        let correct = 0
        for (const q of questions) {
            if (input.answers[q.id] === q.correct_answer) correct++
        }

        if (userId) {
            await testRepository.saveTestResult({
                userId,
                chapter,
                type,
                score: correct,
                total: questions.length,
                answers: input.answers,
                timeSpentSeconds: input.timeSpentSeconds,
            })

            await progressRepository.upsertUserProgress(userId, `${type}_${chapter}`, 'completed', input.timeSpentSeconds)

            if (type === 'pretest') {
                await progressRepository.upsertUserProgress(userId, chapter, 'unlocked')
                await progressRepository.upsertUserProgress(userId, `posttest_${chapter}`, 'unlocked')
            } else if (type === 'posttest') {
                await progressRepository.upsertUserProgress(userId, `questionnaire_${chapter}`, 'unlocked')
            }
        }

        setIsSubmitting(false)
        return correct
    }

    return { questions, isLoading, isEmpty, isSubmitting, submitTest }
}
