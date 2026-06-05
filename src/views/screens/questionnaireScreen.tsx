import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase } from '../../libs/supabaseClient'
import { saveQuestionnaire } from '../../models/repositories/questionnaireRepository'
import { upsertUserProgress } from '../../models/repositories/progressRepository'

type QuestionnaireChapter = 'chapter2' | 'chapter7'

const ARCS_QUESTIONS = [
  { id: 1, text: 'Materi pelajaran menarik perhatian saya.', category: 'Attention' },
  { id: 2, text: 'Cara penyajian materi membuat saya penasaran ingin tahu lebih banyak.', category: 'Attention' },
  { id: 3, text: 'Kegiatan belajar ini terasa relevan dengan kehidupan sehari-hari saya.', category: 'Relevance' },
  { id: 4, text: 'Materi yang dipelajari sesuai dengan kebutuhan belajar saya.', category: 'Relevance' },
  { id: 5, text: 'Saya percaya dapat menguasai materi ini dengan baik.', category: 'Confidence' },
  { id: 6, text: 'Saya merasa mampu menyelesaikan setiap tantangan dalam pelajaran ini.', category: 'Confidence' },
  { id: 7, text: 'Kegiatan belajar ini memuaskan dan menyenangkan.', category: 'Satisfaction' },
  { id: 8, text: 'Saya merasa puas dengan apa yang telah saya pelajari.', category: 'Satisfaction' },
  { id: 9, text: 'Aktivitas dalam pelajaran ini berhasil mempertahankan perhatian saya.', category: 'Attention' },
  { id: 10, text: 'Isi pelajaran ini sesuai dengan minat dan tujuan belajar saya.', category: 'Relevance' },
  { id: 11, text: 'Umpan balik selama belajar membantu saya merasa lebih percaya diri.', category: 'Confidence' },
  { id: 12, text: 'Saya ingin terus belajar materi yang serupa setelah sesi ini.', category: 'Satisfaction' },
]

const LIKERT_OPTIONS = [
  { value: 1, label: 'Sangat Tidak Setuju' },
  { value: 2, label: 'Tidak Setuju' },
  { value: 3, label: 'Netral' },
  { value: 4, label: 'Setuju' },
  { value: 5, label: 'Sangat Setuju' },
]

const CATEGORY_COLOR: Record<string, string> = {
  Attention: 'bg-blue-100 text-blue-700',
  Relevance: 'bg-green-100 text-green-700',
  Confidence: 'bg-purple-100 text-purple-700',
  Satisfaction: 'bg-amber-100 text-amber-700',
}

export default function QuestionnaireScreen() {
  const { chapter } = useParams<{ chapter: string }>()
  const navigate = useNavigate()

  const [answers, setAnswers] = useState<Record<number, number>>({})
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [userId, setUserId] = useState<string | null>(null)
  const [currentIndex, setCurrentIndex] = useState(0)

  const questionChapter = chapter as QuestionnaireChapter
  const isValidChapter = chapter === 'chapter2' || chapter === 'chapter7'

  useEffect(() => {
    if (!isValidChapter) { navigate('/'); return }
    supabase.auth.getSession().then(({ data }) => {
      setUserId(data.session?.user?.id ?? null)
    })
  }, [chapter])

  function selectAnswer(questionId: number, value: number) {
    setAnswers(prev => ({ ...prev, [questionId]: value }))
    if (currentIndex < ARCS_QUESTIONS.length - 1) {
      setTimeout(() => setCurrentIndex(i => i + 1), 300)
    }
  }

  const totalAnswered = Object.keys(answers).length
  const allAnswered = totalAnswered === ARCS_QUESTIONS.length

  async function handleSubmit() {
    if (!allAnswered || submitting) return
    setSubmitting(true)
    if (userId) {
      await saveQuestionnaire(userId, questionChapter, answers)
      await upsertUserProgress(userId, `questionnaire_${questionChapter}`, 'completed')
    }
    setSubmitting(false)
    setSubmitted(true)
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 max-w-md w-full p-8 text-center">
          <div className="text-6xl mb-4">✅</div>
          <h2 className="text-2xl font-bold text-slate-800 mb-2">Terima Kasih!</h2>
          <p className="text-slate-500 mb-6">
            Kuesioner motivasi belajar kamu sudah berhasil tersimpan.
          </p>
          <button
            onClick={() => navigate('/')}
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-colors"
          >
            Kembali ke Dashboard
          </button>
        </div>
      </div>
    )
  }

  const currentQuestion = ARCS_QUESTIONS[currentIndex]
  const progress = (totalAnswered / ARCS_QUESTIONS.length) * 100

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-xs text-slate-400 font-semibold uppercase tracking-wide">Kuesioner Motivasi</p>
              <h1 className="text-slate-800 font-semibold text-sm capitalize">{chapter?.replace('chapter', 'Bab ')}</h1>
            </div>
            <span className="text-sm text-slate-500 font-medium">
              {totalAnswered}/{ARCS_QUESTIONS.length} dijawab
            </span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-2">
            <div
              className="bg-indigo-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-8 space-y-6">
        {/* Question nav dots */}
        <div className="flex flex-wrap justify-center gap-2">
          {ARCS_QUESTIONS.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentIndex(i)}
              className={`w-8 h-8 rounded-full text-xs font-bold transition-all ${
                i === currentIndex
                  ? 'bg-indigo-600 text-white scale-110 shadow-md shadow-indigo-200'
                  : answers[ARCS_QUESTIONS[i].id]
                    ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
                    : 'bg-slate-200 text-slate-500 hover:bg-slate-300'
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>

        {/* Question Card */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <div className="flex items-center gap-2 mb-4">
            <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${CATEGORY_COLOR[currentQuestion.category]}`}>
              {currentQuestion.category}
            </span>
            <span className="text-xs text-slate-400 font-medium">Pertanyaan {currentIndex + 1} dari {ARCS_QUESTIONS.length}</span>
          </div>

          <p className="text-slate-800 text-base leading-relaxed font-medium mb-6">
            {currentQuestion.text}
          </p>

          <div className="space-y-3">
            {LIKERT_OPTIONS.map(opt => {
              const isSelected = answers[currentQuestion.id] === opt.value
              return (
                <button
                  key={opt.value}
                  onClick={() => selectAnswer(currentQuestion.id, opt.value)}
                  className={`w-full flex items-center gap-3 p-4 rounded-xl border-2 text-left transition-all duration-150 ${
                    isSelected
                      ? 'border-indigo-500 bg-indigo-50'
                      : 'border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/50'
                  }`}
                >
                  <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 border-2 transition-all ${
                    isSelected
                      ? 'bg-indigo-600 border-indigo-600 text-white'
                      : 'border-slate-300 text-slate-400'
                  }`}>
                    {opt.value}
                  </span>
                  <span className={`text-sm font-medium ${isSelected ? 'text-indigo-700' : 'text-slate-600'}`}>
                    {opt.label}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-between gap-3">
          <button
            onClick={() => setCurrentIndex(i => Math.max(0, i - 1))}
            disabled={currentIndex === 0}
            className="flex items-center gap-2 px-5 py-2.5 bg-white border border-slate-200 text-slate-600 rounded-xl font-medium text-sm hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            ← Sebelumnya
          </button>

          {currentIndex < ARCS_QUESTIONS.length - 1 ? (
            <button
              onClick={() => setCurrentIndex(i => i + 1)}
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-medium text-sm transition-colors"
            >
              Selanjutnya →
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={!allAnswered || submitting}
              className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl font-semibold text-sm transition-colors shadow-sm"
            >
              {submitting ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Menyimpan...
                </>
              ) : (
                'Kirim Kuesioner ✓'
              )}
            </button>
          )}
        </div>

        {currentIndex === ARCS_QUESTIONS.length - 1 && !allAnswered && (
          <p className="text-center text-xs text-amber-600 bg-amber-50 border border-amber-100 rounded-lg py-2 px-4">
            ⚠️ Masih ada {ARCS_QUESTIONS.length - totalAnswered} pertanyaan yang belum dijawab.
          </p>
        )}
      </main>
    </div>
  )
}
