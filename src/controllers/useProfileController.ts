import { useState, useEffect } from 'react'
import { supabase } from '../libs/supabaseClient'
import { ProgressRepository } from '../models/repositories/progressRepository'
import { QuestionnaireRepository } from '../models/repositories/questionnaireRepository'
import { TestRepository } from '../models/repositories/testRepository'
import type { TestResult } from '../models/entities/testResult'
import type { UserProgress } from '../models/entities/userProgress'
import type { Questionnaire } from '../models/entities/questionnaire'

export function useProfileController() {
    const progressRepository = new ProgressRepository()
    const questionnaireRepository = new QuestionnaireRepository()
    const testRepository = new TestRepository()
    const [testResults, setTestResults] = useState<TestResult[]>([])
    const [progress, setProgress] = useState<UserProgress[]>([])
    const [questionnaires, setQuestionnaires] = useState<Questionnaire[]>([])
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => { loadProfileData() }, [])

    async function loadProfileData(): Promise<void> {
        setIsLoading(true)
        const { data } = await supabase.auth.getSession()
        const uid = data.session?.user?.id
        if (!uid) { setIsLoading(false); return }

        const [tr, prog, qs] = await Promise.all([
            testRepository.fetchMyTestResults(uid),
            progressRepository.getUserProgress(uid),
            questionnaireRepository.getQuestionnaires(uid),
        ])
        setTestResults(tr)
        setProgress(prog)
        setQuestionnaires(qs)
        setIsLoading(false)
    }

    function getTestResult(chapter: string, type: string): TestResult | null {
        return testResults.find(r => r.chapter === chapter && r.type === type) ?? null
    }

    function getProgressStatus(chapterId: string): string {
        return progress.find(p => p.chapter_id === chapterId)?.status ?? 'locked'
    }

    function getProgressTime(chapterId: string): number {
        return progress.find(p => p.chapter_id === chapterId)?.time_spent_seconds ?? 0
    }

    return {
        testResults,
        progress,
        questionnaires,
        isLoading,
        getTestResult,
        getProgressStatus,
        getProgressTime,
    }
}
