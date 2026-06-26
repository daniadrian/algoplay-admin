import { useState, useEffect } from 'react'
import { AdminRepository } from '../models/repositories/adminRepository'
import { QuestionRepository } from '../models/repositories/questionRepository'
import { arrayToCsv, downloadCsv } from '../utils/exportUtils'
import type { StudentRow } from '../types/admin/studentRow'
import type { StudentDetail } from '../types/admin/studentDetail'
import type { GroupComparison } from '../types/admin/groupComparison'
import type { ActivityProgress } from '../types/admin/activityProgress'
import type { AdminActivityLog } from '../types/admin/adminActivityLog'
import type { AdminProfile } from '../types/admin/adminProfile'
import type { Question } from '../models/entities/question'
import { emptyQuestionInput, type QuestionInput } from '../types/inputs/questionInput'
import type { QuestionType, QuestionChapter } from '../types/questionTypes'
import type { AdminTestResult } from '../types/admin/adminTestResult'
import type { AdminQuestionnaire } from '../types/admin/adminQuestionnaire'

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

    async function loadData(): Promise<void> {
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

    async function loadQuestions(): Promise<void> {
        setIsQuestionsLoading(true)
        const data = await questionRepository.fetchQuestions()
        setQuestions(data)
        setIsQuestionsLoading(false)
    }

    async function getAllTestResults(): Promise<AdminTestResult[]> {
        return adminRepository.fetchAllTestResults()
    }

    async function getAllQuestionnaires(): Promise<AdminQuestionnaire[]> {
        return adminRepository.fetchAllQuestionnaires()
    }

    function handleExportStudents(): void {
        const csv = arrayToCsv(students, [
            { key: 'name', label: 'Nama' },
            { key: 'email', label: 'Email' },
            { key: 'groupType', label: 'Grup' },
            { key: 'totalXp', label: 'Total XP' },
            { key: 'level', label: 'Level' },
            { key: 'badgesEarned', label: 'Badges' },
            { key: 'completedActivities', label: 'Aktivitas Selesai' },
            { key: 'lastActive', label: 'Terakhir Aktif' },
        ])
        downloadCsv(csv, `students_${new Date().toISOString().slice(0, 10)}.csv`)
    }

    async function handleExportFull(): Promise<void> {
        const profileMap = new Map(profiles.map(p => [p.id, p]))
        const [testResults, questionnaires] = await Promise.all([
            getAllTestResults(),
            getAllQuestionnaires(),
        ])

        const testRows = testResults.map(r => {
            const profile = profileMap.get(r.user_id)
            return {
                nama: profile?.name ?? '-',
                email: profile?.email ?? '-',
                grup: profile?.group_type ?? '-',
                bab: r.chapter,
                jenis: r.type,
                benar: r.score,
                total: r.total,
                persen: r.total > 0 ? Math.round((r.score / r.total) * 100) : 0,
                waktuDetik: r.time_spent_seconds ?? 0,
                tanggal: new Date(r.completed_at).toLocaleString('id-ID'),
            }
        })
        downloadCsv(arrayToCsv(testRows, [
            { key: 'nama',       label: 'Nama'          },
            { key: 'email',      label: 'Email'         },
            { key: 'grup',       label: 'Grup'          },
            { key: 'bab',        label: 'Bab'           },
            { key: 'jenis',      label: 'Jenis Test'    },
            { key: 'benar',      label: 'Jawaban Benar' },
            { key: 'total',      label: 'Total Soal'    },
            { key: 'persen',     label: 'Nilai (%)'     },
            { key: 'waktuDetik', label: 'Waktu (detik)' },
            { key: 'tanggal',    label: 'Tanggal'       },
        ]), `nilai_test_${new Date().toISOString().slice(0, 10)}.csv`)

        const qRows = questionnaires.map(q => {
            const profile = profileMap.get(q.user_id)
            const items = [q.item_1,q.item_2,q.item_3,q.item_4,q.item_5,q.item_6,q.item_7,q.item_8,q.item_9,q.item_10,q.item_11,q.item_12]
            const avgPerhatian   = ((q.item_1 + q.item_2 + q.item_9) / 3).toFixed(2)
            const avgRelevansi   = ((q.item_3 + q.item_4 + q.item_10) / 3).toFixed(2)
            const avgPercayaDiri = ((q.item_5 + q.item_6 + q.item_11) / 3).toFixed(2)
            const avgKepuasan    = ((q.item_7 + q.item_8 + q.item_12) / 3).toFixed(2)
            const avgTotal       = (items.reduce((a, b) => a + b, 0) / items.length).toFixed(2)
            return {
                nama: profile?.name ?? '-', email: profile?.email ?? '-',
                grup: profile?.group_type ?? '-', bab: q.chapter,
                item_1:q.item_1, item_2:q.item_2, item_3:q.item_3,
                item_4:q.item_4, item_5:q.item_5, item_6:q.item_6,
                item_7:q.item_7, item_8:q.item_8, item_9:q.item_9,
                item_10:q.item_10, item_11:q.item_11, item_12:q.item_12,
                avgPerhatian, avgRelevansi, avgPercayaDiri, avgKepuasan, avgTotal,
                tanggal: new Date(q.created_at).toLocaleString('id-ID'),
            }
        })
        downloadCsv(arrayToCsv(qRows, [
            { key: 'nama', label: 'Nama' }, { key: 'email', label: 'Email' },
            { key: 'grup', label: 'Grup' }, { key: 'bab', label: 'Bab' },
            { key: 'item_1', label: 'Item 1 (Perhatian)' }, { key: 'item_2', label: 'Item 2 (Perhatian)' },
            { key: 'item_3', label: 'Item 3 (Relevansi)' }, { key: 'item_4', label: 'Item 4 (Relevansi)' },
            { key: 'item_5', label: 'Item 5 (Percaya Diri)' }, { key: 'item_6', label: 'Item 6 (Percaya Diri)' },
            { key: 'item_7', label: 'Item 7 (Kepuasan)' }, { key: 'item_8', label: 'Item 8 (Kepuasan)' },
            { key: 'item_9', label: 'Item 9 (Perhatian)' }, { key: 'item_10', label: 'Item 10 (Relevansi)' },
            { key: 'item_11', label: 'Item 11 (Percaya Diri)' }, { key: 'item_12', label: 'Item 12 (Kepuasan)' },
            { key: 'avgPerhatian', label: 'Avg Perhatian' }, { key: 'avgRelevansi', label: 'Avg Relevansi' },
            { key: 'avgPercayaDiri', label: 'Avg Percaya Diri' }, { key: 'avgKepuasan', label: 'Avg Kepuasan' },
            { key: 'avgTotal', label: 'Avg Total ARCS' }, { key: 'tanggal', label: 'Tanggal' },
        ]), `kuesioner_arcs_${new Date().toISOString().slice(0, 10)}.csv`)
    }

    function handleExportLogs(): void {
        const profileMap = new Map(profiles.map(p => [p.id, p]))
        const exportData = logs.map(l => {
            const profile = profileMap.get(l.user_id)
            return {
                studentName: profile?.name ?? '-',
                groupType: profile?.group_type ?? '-',
                activityName: l.activity_name,
                timeSpent: l.time_spent_seconds,
                attempts: l.attempt_count,
                score: l.score,
                completed: l.completed ? 'Ya' : 'Tidak',
                date: new Date(l.created_at).toLocaleString('id-ID'),
            }
        })
        downloadCsv(arrayToCsv(exportData, [
            { key: 'studentName', label: 'Nama Siswa' },
            { key: 'groupType', label: 'Grup' },
            { key: 'activityName', label: 'Aktivitas' },
            { key: 'timeSpent', label: 'Waktu (detik)' },
            { key: 'attempts', label: 'Percobaan' },
            { key: 'score', label: 'Skor' },
            { key: 'completed', label: 'Selesai' },
            { key: 'date', label: 'Tanggal' },
        ]), `activity_logs_${new Date().toISOString().slice(0, 10)}.csv`)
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

    function showQuestionSuccess(msg: string): void {
        setQuestionSuccessMsg(msg)
        setTimeout(() => setQuestionSuccessMsg(null), 3000)
    }

    function openNewForm(filterType: QuestionType | 'all' = 'all', filterChapter: QuestionChapter | 'all' = 'all'): void {
        const defaultType: QuestionType = filterType !== 'all' ? filterType : 'pretest'
        const defaultChapter: QuestionChapter = filterChapter !== 'all' ? filterChapter : 'chapter2'
        const orderIndex = questions.filter(q => q.type === defaultType && q.chapter === defaultChapter).length + 1
        setFormData(emptyQuestionInput(defaultType, defaultChapter, orderIndex))
        setEditingId('new')
        setQuestionError(null)
    }

    function openEditForm(q: Question): void {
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

    function closeForm(): void {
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

    async function handleSaveQuestion(): Promise<void> {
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

    async function handleDeleteQuestion(id: string): Promise<void> {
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
        handleExportStudents,
        handleExportFull,
        handleExportLogs,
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
