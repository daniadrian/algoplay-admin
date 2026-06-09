import { useState, useEffect } from 'react'
import { AdminRepository } from '../models/repositories/adminRepository'
import { QuestionRepository } from '../models/repositories/questionRepository'
import type { StudentRow } from '../types/admin/studentRow'
import type { StudentDetail } from '../types/admin/studentDetail'
import type { GroupComparison } from '../types/admin/groupComparison'
import type { ActivityProgress } from '../types/admin/activityProgress'
import type { AdminActivityLog } from '../types/admin/adminActivityLog'
import type { AdminProfile } from '../types/admin/adminProfile'
import type { Question } from '../models/entities/question'
import type { QuestionInput } from '../types/inputs/questionInput'

const ADMIN_EMAIL = 'admin@gmail.com'

export function useAdminController(id?: string) {
    const adminRepository = new AdminRepository()
    const questionRepository = new QuestionRepository()
    const [students, setStudents] = useState<StudentRow[]>([])
    const [logs, setLogs] = useState<AdminActivityLog[]>([])
    const [profiles, setProfiles] = useState<AdminProfile[]>([])
    const [activityProgress, setActivityProgress] = useState<ActivityProgress[]>([])
    const [groupComparison, setGroupComparison] = useState<GroupComparison[]>([])
    const [isLoading, setIsLoading] = useState(true)

    const [detail, setDetail] = useState<StudentDetail | null>(null)
    const [isDetailLoading, setIsDetailLoading] = useState(true)

    const [questions, setQuestions] = useState<Question[]>([])
    const [isQuestionsLoading, setIsQuestionsLoading] = useState(true)

    useEffect(() => { loadData() }, [])

    useEffect(() => {
        if (!id) return
        setIsDetailLoading(true)
        adminRepository.fetchStudentDetail(id).then(d => {
            setDetail(d)
            setIsDetailLoading(false)
        })
    }, [id])

    useEffect(() => { loadQuestions() }, [])

    async function loadData() {
        setIsLoading(true)
        try {
            const data = await adminRepository.fetchAdminDashboardData()
            setStudents(data.students)
            setLogs(data.logs)
            setProfiles(data.profiles.filter(p => p.email !== ADMIN_EMAIL))
            setActivityProgress(data.activityProgress)
            setGroupComparison(data.groupComparison)
        } catch (err) {
            console.error('Failed to load admin data:', err)
        } finally {
            setIsLoading(false)
        }
    }

    async function loadQuestions() {
        setIsQuestionsLoading(true)
        const data = await questionRepository.fetchQuestions()
        setQuestions(data)
        setIsQuestionsLoading(false)
    }

    async function getAllTestResults() {
        return adminRepository.fetchAllTestResults()
    }

    async function getAllQuestionnaires() {
        return adminRepository.fetchAllQuestionnaires()
    }

    async function addQuestion(input: QuestionInput): Promise<Question | null> {
        const result = await questionRepository.createQuestion(input)
        if (result) {
            setQuestions(prev => [...prev, result].sort((a, b) => a.order_index - b.order_index))
        }
        return result
    }

    async function editQuestion(id: string, input: QuestionInput): Promise<Question | null> {
        const result = await questionRepository.updateQuestion(id, input)
        if (result) {
            setQuestions(prev => prev.map(q => q.id === id ? result : q))
        }
        return result
    }

    async function removeQuestion(id: string): Promise<boolean> {
        const ok = await questionRepository.deleteQuestion(id)
        if (ok) {
            setQuestions(prev => prev.filter(q => q.id !== id))
        }
        return ok
    }

    return {
        students,
        logs,
        profiles,
        activityProgress,
        groupComparison,
        isLoading,
        loadData,
        getAllTestResults,
        getAllQuestionnaires,
        detail,
        isDetailLoading,
        questions,
        isQuestionsLoading,
        addQuestion,
        editQuestion,
        removeQuestion,
    }
}
