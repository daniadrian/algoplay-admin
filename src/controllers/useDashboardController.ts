import { useState, useEffect } from 'react'
import { supabase } from '../libs/supabaseClient'
import { ActivityRepository } from '../models/repositories/activityRepository'
import { ProgressRepository } from '../models/repositories/progressRepository'
import { TestRepository } from '../models/repositories/testRepository'
import type { TestResult } from '../models/entities/testResult'
import type { UserProgress } from '../models/entities/userProgress'
import type { QuestionChapter } from '../types/questionTypes'

export function useDashboardController() {
    const activityRepository = new ActivityRepository()
    const progressRepository = new ProgressRepository()
    const testRepository = new TestRepository()
    const [completedCount, setCompletedCount] = useState(0)
    const [testResults, setTestResults] = useState<TestResult[]>([])
    const [progress, setProgress] = useState<UserProgress[]>([])
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        loadDashboardData()
    }, [])

    async function loadDashboardData(): Promise<void> {
        setIsLoading(true)
        const { data } = await supabase.auth.getSession()
        const uid = data.session?.user?.id
        if (!uid) { setIsLoading(false); return }

        const [completed, results, prog] = await Promise.all([
            activityRepository.getCompletedActivities(uid),
            testRepository.fetchMyTestResults(uid),
            progressRepository.getUserProgress(uid),
        ])
        setCompletedCount(completed.size)
        setTestResults(results)
        setProgress(prog)
        setIsLoading(false)
    }

    function getProgressStatus(chapterId: string): string {
        return progress.find(p => p.chapter_id === chapterId)?.status ?? 'locked'
    }

    function isLocked(chapterId: string): boolean {
        return getProgressStatus(chapterId) === 'locked'
    }

    function getTestResult(chapter: QuestionChapter, type: 'pretest' | 'posttest'): TestResult | null {
        return testResults.find(r => r.chapter === chapter && r.type === type) ?? null
    }

    return {
        completedCount,
        testResults,
        progress,
        isLoading,
        getProgressStatus,
        isLocked,
        getTestResult,
    }
}
