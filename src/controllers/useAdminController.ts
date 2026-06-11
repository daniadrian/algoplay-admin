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
import type { QuestionType, QuestionChapter } from '../types/questionTypes'

const ADMIN_EMAIL = 'admin@gmail.com'

function emptyQuestionInput(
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

    const [editingId, setEditingId] = useState<string | 'new' | null>(null)
    const [formData, setFormData] = useState<QuestionInput>(emptyQuestionInput())
    const [saving, setSaving] = useState(false)
    const [deletingId, setDeletingId] = useState<string | null>(null)
    const [questionError, setQuestionError] = useState<string | null>(null)
    const [questionSuccessMsg, setQuestionSuccessMsg] = useState<string | null>(null)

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

    function showQuestionSuccess(msg: string) {
        setQuestionSuccessMsg(msg)
        setTimeout(() => setQuestionSuccessMsg(null), 3000)
    }

    function openNewForm(filterType: QuestionType | 'all' = 'all', filterChapter: QuestionChapter | 'all' = 'all') {
        const defaultType: QuestionType = filterType !== 'all' ? filterType : 'pretest'
        const defaultChapter: QuestionChapter = filterChapter !== 'all' ? filterChapter : 'chapter2'
        const orderIndex = questions.filter(q => q.type === defaultType && q.chapter === defaultChapter).length + 1
        setFormData(emptyQuestionInput(defaultType, defaultChapter, orderIndex))
        setEditingId('new')
        setQuestionError(null)
    }

    function openEditForm(q: Question) {
        setFormData({
            question_text: q.question_text,
            options: q.options,
            correct_answer: q.correct_answer,
            type: q.type,
            chapter: q.chapter,
            order_index: q.order_index,
        })
        setEditingId(q.id)
        setQuestionError(null)
    }

    function closeForm() {
        setEditingId(null)
        setQuestionError(null)
    }

    function validateForm(): string | null {
        if (!formData.question_text.trim()) return 'Teks soal tidak boleh kosong.'
        for (const opt of formData.options) {
            if (!opt.text.trim()) return `Opsi ${opt.label} tidak boleh kosong.`
        }
        return null
    }

    async function handleSaveQuestion() {
        const validationError = validateForm()
        if (validationError) { setQuestionError(validationError); return }
        setSaving(true)
        setQuestionError(null)

        if (editingId === 'new') {
            const result = await addQuestion(formData)
            if (!result) {
                setQuestionError('Gagal menyimpan soal. Coba lagi.')
            } else {
                closeForm()
                showQuestionSuccess('Soal berhasil ditambahkan!')
            }
        } else if (editingId) {
            const result = await editQuestion(editingId, formData)
            if (!result) {
                setQuestionError('Gagal memperbarui soal. Coba lagi.')
            } else {
                closeForm()
                showQuestionSuccess('Soal berhasil diperbarui!')
            }
        }
        setSaving(false)
    }

    async function handleDeleteQuestion(id: string) {
        setDeletingId(id)
        const ok = await removeQuestion(id)
        if (ok) showQuestionSuccess('Soal berhasil dihapus.')
        setDeletingId(null)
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
        editingId,
        formData,
        setFormData,
        saving,
        deletingId,
        questionError,
        questionSuccessMsg,
        openNewForm,
        openEditForm,
        closeForm,
        handleSaveQuestion,
        handleDeleteQuestion,
    }
}
