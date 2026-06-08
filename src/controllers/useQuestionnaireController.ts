import { useState } from 'react'
import { supabase } from '../libs/supabaseClient'
import { saveQuestionnaire } from '../models/repositories/questionnaireRepository'
import { upsertUserProgress } from '../models/repositories/progressRepository'

type QuestionnaireChapter = 'chapter2' | 'chapter7'

export function useQuestionnaireController() {
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [error, setError] = useState<string | null>(null)

    async function submitQuestionnaire(
        chapter: QuestionnaireChapter,
        answers: Record<number, number>,
    ): Promise<boolean> {
        setIsSubmitting(true)
        setError(null)

        const { data } = await supabase.auth.getSession()
        const userId = data.session?.user?.id
        if (!userId) {
            setError('Sesi tidak ditemukan.')
            setIsSubmitting(false)
            return false
        }

        await saveQuestionnaire(userId, chapter, answers)
        await upsertUserProgress(userId, `questionnaire_${chapter}`, 'completed')

        setIsSubmitting(false)
        return true
    }

    return { submitQuestionnaire, isSubmitting, error }
}
