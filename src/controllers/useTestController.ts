import { useState, useEffect } from 'react'
import { supabase } from '../libs/supabaseClient'
import { QuestionRepository } from '../models/repositories/questionRepository'
import { TestRepository } from '../models/repositories/testRepository'
import { ProgressRepository } from '../models/repositories/progressRepository'
import type { Question } from '../models/entities/question'
import type { QuestionType, QuestionChapter } from '../types/questionTypes'

export type TestState = 'loading' | 'empty' | 'quiz' | 'submitting' | 'result'

export function useTestController(type: QuestionType, chapter: QuestionChapter) {
    const questionRepository = new QuestionRepository()
    const testRepository = new TestRepository()
    const progressRepository = new ProgressRepository()

    const [questions, setQuestions] = useState<Question[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [isEmpty, setIsEmpty] = useState(false)
    const [isSubmitting, setIsSubmitting] = useState(false)

    const [testState, setTestState] = useState<TestState>('loading')
    const [currentIndex, setCurrentIndex] = useState(0)
    const [answers, setAnswers] = useState<Record<string, string>>({})
    const [score, setScore] = useState(0)
    const [timeSpent, setTimeSpent] = useState(0)

    useEffect(() => { loadQuestions() }, [type, chapter])

    useEffect(() => {
        if (isLoading) { setTestState('loading'); return }
        if (isEmpty) { setTestState('empty'); return }
        setTestState('quiz')
    }, [isLoading, isEmpty])

    async function loadQuestions(): Promise<void> {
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

    function selectAnswer(questionId: string, label: string): void {
        setAnswers(prev => ({ ...prev, [questionId]: label }))
    }

    async function handleSubmit(timeSpentSeconds: number): Promise<void> {
        setTestState('submitting')
        setIsSubmitting(true)
        setTimeSpent(timeSpentSeconds)

        const { data } = await supabase.auth.getSession()
        const userId = data.session?.user?.id

        let correct = 0
        for (const q of questions) {
            if (answers[q.id] === q.correct_answer) correct++
        }

        if (userId) {
            await testRepository.saveTestResult({
                userId,
                chapter,
                type,
                score: correct,
                total: questions.length,
                answers,
                timeSpentSeconds,
            })

            await progressRepository.upsertUserProgress(userId, `${type}_${chapter}`, 'completed', timeSpentSeconds)

            if (type === 'pretest') {
                await progressRepository.upsertUserProgress(userId, chapter, 'unlocked')
                await progressRepository.upsertUserProgress(userId, `posttest_${chapter}`, 'unlocked')
            } else if (type === 'posttest') {
                await progressRepository.upsertUserProgress(userId, `questionnaire_${chapter}`, 'unlocked')
            }
        }

        setScore(correct)
        setIsSubmitting(false)
        setTestState('result')
    }

    function resetQuiz(): void {
        setAnswers({})
        setCurrentIndex(0)
        setScore(0)
        setTestState('quiz')
    }

    return {
        questions, isLoading, isEmpty, isSubmitting,
        testState, currentIndex, setCurrentIndex,
        answers, score, timeSpent,
        selectAnswer, handleSubmit, resetQuiz,
    }
}
