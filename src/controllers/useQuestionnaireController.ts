import { useState } from 'react'
import { supabase } from '../libs/supabaseClient'
import { QuestionnaireRepository } from '../models/repositories/questionnaireRepository'
import { ProgressRepository } from '../models/repositories/progressRepository'

type QuestionnaireChapter = 'chapter2' | 'chapter7'

export function useQuestionnaireController() {
    const questionnaireRepository = new QuestionnaireRepository()
    const progressRepository = new ProgressRepository()
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [answers, setAnswers] = useState<Record<number, number>>({})
    const [submitted, setSubmitted] = useState(false)
    const [currentIndex, setCurrentIndex] = useState(0)

    function selectAnswer(questionId: number, value: number, totalQuestions: number): void {
        setAnswers(prev => ({ ...prev, [questionId]: value }))
        if (currentIndex < totalQuestions - 1) {
            setTimeout(() => setCurrentIndex(i => i + 1), 300)
        }
    }

    async function handleSubmit(chapter: QuestionnaireChapter, totalQuestions: number): Promise<void> {
        if (isSubmitting || Object.keys(answers).length < totalQuestions) return
        setIsSubmitting(true)
        setError(null)

        const { data } = await supabase.auth.getSession()
        const userId = data.session?.user?.id
        if (!userId) {
            setError('Sesi tidak ditemukan.')
            setIsSubmitting(false)
            return
        }

        await questionnaireRepository.saveQuestionnaire(userId, chapter, answers)
        await progressRepository.upsertUserProgress(userId, `questionnaire_${chapter}`, 'completed')

        setIsSubmitting(false)
        setSubmitted(true)
    }

    return { isSubmitting, error, answers, submitted, currentIndex, setCurrentIndex, selectAnswer, handleSubmit }
}
