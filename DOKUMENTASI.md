# Dokumentasi Project: Computational Thinking App

> **Skripsi oleh Dani Adrian**
> Aplikasi web untuk penelitian pembelajaran Berpikir Komputasional berbasis Gamifikasi dengan desain eksperimen crossover.

---

## Daftar Isi

1. [Overview Project](#1-overview-project)
2. [Tech Stack](#2-tech-stack)
3. [Arsitektur Aplikasi](#3-arsitektur-aplikasi)
4. [Struktur Folder & File](#4-struktur-folder--file)
5. [Sistem Autentikasi](#5-sistem-autentikasi)
6. [Sistem Routing](#6-sistem-routing)
7. [State Management (Zustand)](#7-state-management-zustand)
8. [Database Schema (Supabase)](#8-database-schema-supabase)
9. [Fitur Siswa](#9-fitur-siswa)
10. [Fitur Admin](#10-fitur-admin)
11. [Sistem Gamifikasi](#11-sistem-gamifikasi)
12. [Aktivitas Pembelajaran](#12-aktivitas-pembelajaran)
13. [Blockly Custom Blocks](#13-blockly-custom-blocks)
14. [React Native WebView Bridge](#14-react-native-webview-bridge)
15. [Alur Penelitian & Desain Crossover](#15-alur-penelitian--desain-crossover)
16. [Instrumen Pengukuran](#16-instrumen-pengukuran)
17. [Export Data CSV](#17-export-data-csv)
18. [Environment Variables](#18-environment-variables)
19. [Cara Menjalankan](#19-cara-menjalankan)

---

## 1. Overview Project

### Tujuan
Aplikasi ini merupakan platform pembelajaran interaktif yang dibuat sebagai bagian dari penelitian skripsi tentang **pengaruh gamifikasi terhadap pembelajaran algoritma dan berpikir komputasional**. Aplikasi menggunakan **desain eksperimen crossover** di mana siswa dibagi ke dalam dua kelompok (Grup A dan Grup B) yang masing-masing mengalami kondisi gamified dan non-gamified secara bergantian.

### Konteks Penelitian
- **Subjek:** Siswa tingkat SMP/SMA
- **Materi:** Bab 2 (Pengenalan Pola / Pattern Recognition) dan Bab 7 (Visual Programming / Scratch-like)
- **Desain:** Crossover — Grup A mendapat gamifikasi di Bab 2, Grup B mendapat gamifikasi di Bab 7 (atau sebaliknya)
- **Data yang dikumpulkan:** Skor pre-test/post-test, waktu pengerjaan, jumlah percobaan, skor kuesioner RIMMS, aktivitas log
- **Pengukuran motivasi:** Kuesioner RIMMS 12 item berbasis model ARCS (Attention, Relevance, Confidence, Satisfaction)

### Dual Platform
Aplikasi ini berjalan di dua konteks:
1. **Browser web langsung** — siswa login dengan email/password atau Google OAuth
2. **React Native WebView** — web app di-embed dalam aplikasi mobile, token autentikasi diinjeksikan dari native app

---

## 2. Tech Stack

| Kategori | Library / Tool | Versi | Kegunaan |
|----------|---------------|-------|----------|
| Frontend Framework | React | 18.3.1 | UI framework utama |
| Bahasa | TypeScript | ~5.6.2 | Type safety |
| Build Tool | Vite | 5.4.10 | Dev server + bundler |
| Styling | Tailwind CSS | 3.4.0 | Utility-first CSS |
| CSS Preprocessor | PostCSS + Autoprefixer | 8.4.32 | CSS build pipeline |
| Routing | React Router DOM | 6.21.0 | SPA routing |
| State Management | Zustand | 4.4.7 | Global state + localStorage persist |
| Backend / DB | Supabase JS | 2.39.0 | Auth, Database, RLS |
| Visual Programming | Blockly | 11.0.0 | Block-based coding editor |
| Canvas / Animasi | React Konva + Konva | 18.2.10 / 9.3.0 | Sprite rendering & animasi |
| Drag & Drop | @dnd-kit/core, @dnd-kit/sortable | 6.1.0 / 8.0.0 | Bead drag-and-drop |
| Deploy | Vercel | — | Hosting & deployment |
| Linter | ESLint 9 + typescript-eslint | 9.13.0 | Code quality |

---

## 3. Arsitektur Aplikasi

```
┌─────────────────────────────────────────────────────────────┐
│                      Browser / WebView                       │
│                                                             │
│  ┌───────────────────────────────────────────────────────┐  │
│  │                    React App (Vite)                   │  │
│  │                                                       │  │
│  │  ┌─────────────┐  ┌──────────────────────────────┐   │  │
│  │  │  Zustand    │  │   React Router DOM v6        │   │  │
│  │  │  AppStore   │  │   (BrowserRouter)            │   │  │
│  │  │  (persist)  │  │                              │   │  │
│  │  └─────────────┘  └──────────────────────────────┘   │  │
│  │                                                       │  │
│  │  ┌──────────┐ ┌──────────┐ ┌────────────────────┐    │  │
│  │  │  Auth    │ │  Student │ │     Admin          │    │  │
│  │  │  Pages   │ │  Pages   │ │     Pages          │    │  │
│  │  └──────────┘ └──────────┘ └────────────────────┘    │  │
│  │                                                       │  │
│  │  ┌────────────────────────────────────────────────┐   │  │
│  │  │              lib/ (services)                   │   │  │
│  │  │  supabase.ts | adminService.ts | testService.ts│   │  │
│  │  │  questionService.ts | bridge.ts | exportUtils  │   │  │
│  │  └────────────────────────────────────────────────┘   │  │
│  └───────────────────────────────────────────────────────┘  │
│                                                             │
└────────────────────────┬────────────────────────────────────┘
                         │ HTTPS (REST + Realtime)
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                    Supabase (Backend)                        │
│                                                             │
│  ┌──────────────┐  ┌────────────────┐  ┌────────────────┐  │
│  │  Auth        │  │  PostgreSQL DB │  │  Row Level     │  │
│  │  (JWT/OAuth) │  │  (9 tables)    │  │  Security      │  │
│  └──────────────┘  └────────────────┘  └────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

### Pola Desain
- **Feature-based folder structure** — setiap fitur besar punya folder sendiri di `src/features/`
- **Centralized state** — satu Zustand store untuk semua global state
- **Service layer** — semua panggilan ke Supabase dienkapsulasi di `src/lib/`
- **Guard components** — `AuthGuard` dan `AdminGuard` melindungi routes
- **Ref-based imperative API** — Blockly dan VisualStage diekspos via `forwardRef` + `useImperativeHandle`

---

## 4. Struktur Folder & File

```
skrispi/
├── index.html                    # Entry HTML, mount point #root
├── package.json                  # Dependencies & scripts
├── vite.config.ts                # Vite config (@vitejs/plugin-react)
├── tailwind.config.js            # Tailwind config
├── postcss.config.js             # PostCSS pipeline
├── tsconfig.json                 # TypeScript root config
├── tsconfig.app.json             # TypeScript app config (DOM)
├── tsconfig.node.json            # TypeScript node config (Vite)
├── vercel.json                   # Vercel SPA rewrite rules
├── .env.example                  # Template env vars
├── .env                          # Env vars (tidak di-commit)
│
├── supabase/
│   ├── schema.sql                # Skema DB lengkap (9 tabel + RLS + views)
│   └── migrations/
│       └── 20250327120000_add_time_spent_to_test_results.sql
│
└── src/
    ├── main.tsx                  # Entry React (BrowserRouter, StrictMode)
    ├── App.tsx                   # Root router (semua route definitions)
    ├── index.css                 # Global CSS + Tailwind directives
    ├── vite-env.d.ts             # Vite env type declarations
    │
    ├── types/
    │   └── index.ts              # Semua TypeScript interfaces & types
    │
    ├── stores/
    │   └── useAppStore.ts        # Zustand global store
    │
    ├── constants/
    │   └── gamification.ts       # XP rewards per aktivitas, fungsi xpToLevel()
    │
    ├── hooks/
    │   ├── useAuth.ts            # Hook autentikasi Supabase
    │   └── useTimeTracker.ts     # Hook tracking waktu aktivitas
    │
    ├── lib/
    │   ├── supabase.ts           # Supabase client + semua DB functions
    │   ├── adminService.ts       # Fungsi khusus admin (fetch data penelitian)
    │   ├── questionService.ts    # CRUD soal pre/post-test
    │   ├── testService.ts        # Simpan & ambil hasil test
    │   ├── exportUtils.ts        # CSV export utilities
    │   └── bridge.ts             # React Native WebView bridge
    │
    ├── components/
    │   ├── layout/
    │   │   ├── MainLayout.tsx    # Layout utama siswa (header + nav + footer)
    │   │   ├── GamificationHeader.tsx  # Header gamified (XP bar, badges, level)
    │   │   ├── AuthGuard.tsx     # Redirect ke /login jika belum auth
    │   │   └── AdminGuard.tsx    # Redirect ke /login jika bukan admin
    │   │
    │   ├── activities/
    │   │   └── BeadPatternActivity.tsx  # Drag-and-drop bead pattern (Bab 2)
    │   │
    │   ├── blockly/
    │   │   ├── BlocklyWorkspace.tsx     # Komponen Blockly editor
    │   │   ├── robotBlocks.ts           # Blok & toolbox khusus Robot Manual
    │   │   └── blocks/
    │   │       └── customBlocks.ts      # Definisi custom blocks Blockly (B. Indonesia)
    │   │
    │   └── stage/
    │       └── VisualStage.tsx   # Canvas Konva (sprite kucing, animasi eksekusi)
    │
    └── features/
        ├── auth/
        │   ├── LoginPage.tsx     # Form login (email/password + Google OAuth)
        │   ├── RegisterPage.tsx  # Form registrasi
        │   └── ProfileSetupPage.tsx  # Setup profil setelah Google login pertama
        │
        ├── dashboard/
        │   └── DashboardPage.tsx # Beranda siswa (progress, modul, achievements)
        │
        ├── profile/
        │   └── ProfileDashboardPage.tsx  # Profil siswa + statistik
        │
        ├── learning-modules/
        │   ├── Chapter2Page.tsx          # Bab 2: Pengenalan Pola (Bead Activity)
        │   ├── Chapter7ListPage.tsx      # Daftar aktivitas Bab 7
        │   ├── Chapter7Page.tsx          # Bab 7: Visual Programming (Blockly + Stage)
        │   ├── APActivityPage.tsx        # Aktivitas ap-k7-02/03/04 (Blockly + Stage)
        │   ├── RobotManualPage.tsx       # ap-k7-08: Robot di grid 10x10
        │   └── TestPage.tsx              # Pre-test / Post-test (multiple choice)
        │
        ├── questionnaire/
        │   └── QuestionnairePage.tsx     # Kuesioner RIMMS 12 item (skala Likert 1-5)
        │
        └── admin/
            ├── AdminLayout.tsx           # Sidebar layout admin (dark theme)
            ├── AdminDashboardPage.tsx    # Dashboard data penelitian + export CSV
            ├── AdminUsersPage.tsx        # Daftar semua siswa
            ├── AdminStudentDetailPage.tsx # Detail profil + data satu siswa
            ├── AdminLogsPage.tsx         # Activity logs semua siswa
            └── AdminQuestionsPage.tsx    # CRUD soal pre/post-test
```

---

## 5. Sistem Autentikasi

### File: `src/lib/supabase.ts`, `src/hooks/useAuth.ts`

Aplikasi mendukung dua metode autentikasi:

#### 5.1 Email & Password
```
LoginPage → signInWithEmail() → supabase.auth.signInWithPassword()
RegisterPage → signUpWithEmail() → supabase.auth.signUp()
```

#### 5.2 Google OAuth
```
LoginPage (tombol Google) → signInWithGoogle()
  → supabase.auth.signInWithOAuth({ provider: 'google' })
  → Redirect ke Google consent screen
  → Callback ke app → ProfileSetupPage (jika profil belum ada)
```

#### 5.3 WebView Token Injection (React Native)
Untuk embedded routes (`/embed/*`), token diinjeksikan dari native app:
```javascript
// Native app (React Native) mengatur window globals:
window.__NATIVE_AUTH_TOKEN__ = "jwt_access_token"
window.__IS_EMBEDDED__ = true
window.__IS_GAMIFIED__ = true | false

// Web app membacanya:
setAuthTokenFromNative() → supabase.auth.setSession({ access_token: token })
```

Supabase client dikonfigurasi khusus untuk embedded mode:
- `persistSession: false` — tidak menyimpan ke localStorage
- `autoRefreshToken: false` — native app yang handle refresh

#### 5.4 Hook `useAuth`
```typescript
const { session, isLoading, needsProfileSetup } = useAuth()
```
- Mendengarkan `supabase.auth.onAuthStateChange`
- Load profil + gamification stats saat session aktif
- Set `userSession` ke Zustand store
- Set `needsProfileSetup = true` jika user Google belum punya profil

#### 5.5 Guard Components
- **`AuthGuard`** — cek `supabase.auth.getSession()`, redirect ke `/login` jika tidak ada session
- **`AdminGuard`** — cek session + `user.email === 'admin@gmail.com'`, redirect jika bukan admin

---

## 6. Sistem Routing

### File: `src/App.tsx`

```
/login                          → LoginPage (public)
/register                       → RegisterPage (public)
/profile-setup                  → ProfileSetupPage (public)

/ (AuthGuard)
├── /                           → DashboardPage
├── /profile                    → ProfileDashboardPage
├── /chapter2                   → Chapter2Page
├── /chapter7                   → Chapter7ListPage
├── /test/:type/:chapter        → TestPage  (type: pretest|posttest, chapter: chapter2|chapter7)
└── /questionnaire/:chapter     → QuestionnairePage

/admin (AdminGuard)
├── /admin                      → AdminDashboardPage
├── /admin/users                → AdminUsersPage
├── /admin/users/:id            → AdminStudentDetailPage
├── /admin/logs                 → AdminLogsPage
└── /admin/questions            → AdminQuestionsPage

/embed/* (NO auth guard — token diinjeksikan native)
├── /embed/chapter7             → Chapter7Page (isEmbedded=true)
├── /embed/ap-k7-02             → APActivityPage (activityId="ap-k7-02")
├── /embed/ap-k7-03             → APActivityPage (activityId="ap-k7-03")
├── /embed/ap-k7-04             → APActivityPage (activityId="ap-k7-04")
└── /embed/ap-k7-08             → RobotManualPage
```

---

## 7. State Management (Zustand)

### File: `src/stores/useAppStore.ts`

Store tunggal yang menggunakan `persist` middleware untuk menyimpan `userSession` dan `isGamified` ke **localStorage** (key: `computational-thinking-storage`).

#### State yang dikelola:

| State | Type | Deskripsi |
|-------|------|-----------|
| `userSession` | `UserSession \| null` | Data user yang sedang login (id, nama, email, grup, XP, level, badges) |
| `isGamified` | `boolean` | Mode saat ini: gamified (`true`) atau non-gamified (`false`) |
| `activeModule` | `ModuleType \| null` | Modul yang sedang aktif (`'chapter2'` / `'chapter7'`) |
| `sprite` | `SpriteState` | Posisi, rotasi, dan animasi sprite kucing di VisualStage |
| `executionQueue` | `ExecutionCommand[]` | Antrian perintah eksekusi dari Blockly |
| `activityStartTime` | `number \| null` | Timestamp mulai aktivitas (untuk tracking waktu) |

#### Actions penting:

```typescript
// User
setUserSession(session)         // Set/clear user login
addXP(amount)                   // Tambah XP + recalculate level
addBadge(badge)                 // Tambah badge (idempotent)

// Gamification
setGamificationMode(mode)       // Paksa set mode gamified/non-gamified
toggleGamificationMode()        // Toggle

// Sprite (Visual Stage)
setSpritePosition(x, y)
setSpriteRotation(rotation)
resetSprite()                   // Kembali ke posisi default (200, 200)
setAnimating(isAnimating)

// Time Tracking
startActivity()                 // Mulai timer (simpan Date.now())
stopActivity()                  // Stop + return elapsed seconds
getElapsedTime()                // Baca elapsed tanpa stop
```

#### Crossover Logic di MainLayout:
```typescript
// Grup A gamified di Chapter 2, non-gamified di Chapter 7
// Grup B sebaliknya
if (path.startsWith('/chapter2')) setGamificationMode(group === 'A')
if (path.startsWith('/chapter7')) setGamificationMode(group === 'B')
```

---

## 8. Database Schema (Supabase)

### File: `supabase/schema.sql`

Semua tabel menggunakan **Row Level Security (RLS)** — siswa hanya bisa akses data milik sendiri, admin (`admin@gmail.com`) bisa akses semua data.

#### Tabel 1: `profiles`
```sql
id          UUID PRIMARY KEY → auth.users(id)
name        TEXT NOT NULL
email       TEXT
class_name  TEXT
group_type  TEXT CHECK IN ('A', 'B')
created_at  TIMESTAMPTZ
updated_at  TIMESTAMPTZ
```
Menyimpan profil siswa dan pengelompokan eksperimen.

#### Tabel 2: `activity_logs`
```sql
id                  UUID PK
user_id             UUID → profiles(id)
activity_name       TEXT          -- e.g., 'chapter2_bead_pattern', 'ap-k7-02'
time_spent_seconds  INTEGER
attempt_count       INTEGER
score               INTEGER
completed           BOOLEAN
metadata            JSONB
created_at          TIMESTAMPTZ
```
Log setiap aktivitas untuk analisis data penelitian (Y1, Y2, Y3).

#### Tabel 3: `gamification_stats`
```sql
user_id             UUID PK → profiles(id)
total_xp            INTEGER DEFAULT 0
level               INTEGER DEFAULT 1
badges_earned       TEXT[]  DEFAULT '{}'
achievements        JSONB
streak_days         INTEGER DEFAULT 0
last_activity_date  DATE
updated_at          TIMESTAMPTZ
```

#### Tabel 4: `experiment_sessions`
```sql
id              UUID PK
user_id         UUID → profiles(id)
session_number  INTEGER    -- 1 atau 2 (crossover)
is_gamified     BOOLEAN
chapter         TEXT       -- 'chapter2' atau 'chapter7'
started_at      TIMESTAMPTZ
ended_at        TIMESTAMPTZ
pre_test_score  INTEGER
post_test_score INTEGER
notes           TEXT
```
Tracking sesi eksperimen crossover.

#### Tabel 5: `questions`
```sql
id            UUID PK
question_text TEXT
options       JSONB   -- [{label: 'A', text: '...'}, ...]
correct_answer TEXT   -- 'A', 'B', 'C', atau 'D'
type          TEXT    CHECK IN ('pretest', 'posttest')
chapter       TEXT    CHECK IN ('chapter2', 'chapter7')
order_index   INTEGER
created_at    TIMESTAMPTZ
updated_at    TIMESTAMPTZ
```
Soal pre-test dan post-test. Hanya admin yang bisa CRUD.

#### Tabel 6: `test_results`
```sql
id                  UUID PK
user_id             UUID → profiles(id)
chapter             TEXT   CHECK IN ('chapter2', 'chapter7')
type                TEXT   CHECK IN ('pretest', 'posttest')
score               INTEGER   -- jumlah jawaban benar
total               INTEGER   -- total soal
answers             JSONB     -- {question_id: 'A'|'B'|'C'|'D'}
time_spent_seconds  INTEGER
completed_at        TIMESTAMPTZ
```

#### Tabel 7: `questionnaires`
```sql
id        UUID PK
user_id   UUID → profiles(id)
chapter   TEXT   CHECK IN ('chapter2', 'chapter7')
item_1  ... item_12   INTEGER CHECK (1-5)  -- Skala Likert
created_at  TIMESTAMPTZ
```
Jawaban kuesioner RIMMS 12 item.

#### Tabel 8: `user_progress`
```sql
id                  UUID PK
user_id             UUID → profiles(id)
chapter_id          TEXT    -- e.g., 'pretest_chapter2', 'chapter2', 'posttest_chapter2', ...
status              TEXT    CHECK IN ('locked', 'unlocked', 'completed')
time_spent_seconds  INTEGER DEFAULT 0
created_at          TIMESTAMPTZ
updated_at          TIMESTAMPTZ
UNIQUE(user_id, chapter_id)
```
Mengontrol progress dan penguncian antar tahap pembelajaran.

#### Views (untuk analisis penelitian):
- `learning_efficiency_summary` — ringkasan efisiensi belajar per user per aktivitas
- `gamification_comparison` — perbandingan rata-rata peningkatan skor gamified vs non-gamified

---

## 9. Fitur Siswa

### 9.1 Dashboard (`/`)
**File:** `src/features/dashboard/DashboardPage.tsx`

Halaman utama setelah login. Menampilkan:
- **Quick Stats** (hanya mode gamified): Level, Total XP, jumlah badge, jumlah aktivitas selesai
- **Learning Flow per Chapter** — 4 tahap berurutan untuk setiap bab:
  ```
  [Pre-test] → [Materi] → [Post-test] → [Kuesioner]
  ```
  Setiap tahap terkunci sampai tahap sebelumnya selesai
- **Achievements** (gamified): 4 badge yang bisa diraih
- **Informasi Penelitian**: mode saat ini & grup eksperimen

### 9.2 Chapter 2 — Pengenalan Pola (`/chapter2`)
**File:** `src/features/learning-modules/Chapter2Page.tsx`

- Menampilkan tujuan pembelajaran
- Timer waktu belajar (live update per detik)
- Badge XP dan Level (hanya gamified)
- Komponen `BeadPatternActivity` untuk drag-and-drop manik
- Setelah selesai: progress `chapter2 → completed`, unlock `posttest_chapter2`

### 9.3 Chapter 7 — Visual Programming
**File:** `src/features/learning-modules/Chapter7Page.tsx`, `Chapter7ListPage.tsx`

`Chapter7ListPage` menampilkan daftar 4 aktivitas:
- `ap-k7-02` — Objek Pertama (Gerak Maju + Putar)
- `ap-k7-03` — Jalan Tanpa Henti (Loop/Ulangi)
- `ap-k7-04` — Gerakan Natural (Tunggu + animasi)
- `ap-k7-08` — Robot Manual (grid 10×10)

`Chapter7Page` adalah editor visual programming penuh:
- Panel kiri: Blockly workspace
- Panel kanan: VisualStage (kanvas sprite kucing)
- Tab switcher: Editor ↔ Output
- Bisa dijalankan sebagai halaman standalone atau embedded (`isEmbedded=true`)

### 9.4 Test (Pre-test / Post-test) (`/test/:type/:chapter`)
**File:** `src/features/learning-modules/TestPage.tsx`

- Load soal dari Supabase berdasarkan `type` + `chapter`
- Timer pengerjaan (live)
- Multiple choice A/B/C/D — navigasi per soal
- Submit → hitung skor → tampil hasil + persentase
- Simpan ke `test_results`, update `user_progress`
- Unlock tahap berikutnya setelah submit

### 9.5 Kuesioner (`/questionnaire/:chapter`)
**File:** `src/features/questionnaire/QuestionnairePage.tsx`

- 12 pertanyaan RIMMS (4 dimensi ARCS, masing-masing 3 item)
- Skala Likert 1-5 (Sangat Tidak Setuju → Sangat Setuju)
- Harus menjawab semua sebelum bisa submit
- Setelah submit: progress `questionnaire_chapter2 → completed`, unlock `pretest_chapter7`

### 9.6 Profil (`/profile`)
**File:** `src/features/profile/ProfileDashboardPage.tsx`

Menampilkan data profil siswa dan statistik pembelajaran.

---

## 10. Fitur Admin

Akses melalui route `/admin`, hanya untuk `admin@gmail.com`.

### 10.1 Admin Layout
**File:** `src/features/admin/AdminLayout.tsx`

Sidebar dark theme (Slate 800/900) dengan:
- Logo "A" + "Admin Panel"
- Toggle collapse sidebar
- Menu: Dashboard, Siswa, Activity Logs, Manajemen Soal
- Link balik ke halaman utama
- Tombol logout

### 10.2 Admin Dashboard (`/admin`)
**File:** `src/features/admin/AdminDashboardPage.tsx`

Menampilkan:
- **Overview stats**: total siswa, siswa aktif, pembagian Grup A/B
- **Tabel siswa**: nama, email, grup, XP, level, aktivitas selesai, terakhir aktif
  - Sortable columns, search by nama/email
- **Group comparison**: rata-rata XP, waktu per aktivitas, percobaan, aktivitas selesai per grup
- **Activity progress**: per nama aktivitas (total siswa, yang selesai, avg waktu, avg percobaan, avg skor)
- **Export CSV**: tombol download data siswa, activity logs, hasil test, kuesioner

### 10.3 Admin Users (`/admin/users`)
**File:** `src/features/admin/AdminUsersPage.tsx`

Daftar semua profil siswa dengan link ke detail.

### 10.4 Student Detail (`/admin/users/:id`)
**File:** `src/features/admin/AdminStudentDetailPage.tsx`

Detail lengkap satu siswa: profil, progress, hasil test, activity logs, questionnaire.

### 10.5 Activity Logs (`/admin/logs`)
**File:** `src/features/admin/AdminLogsPage.tsx`

Semua activity log dari semua siswa, bisa difilter.

### 10.6 Manajemen Soal (`/admin/questions`)
**File:** `src/features/admin/AdminQuestionsPage.tsx`

CRUD soal pre-test dan post-test:
- Filter per chapter dan type
- Tambah soal baru (form)
- Edit soal yang ada
- Hapus soal
- Reorder soal (drag & drop)

---

## 11. Sistem Gamifikasi

### File: `src/constants/gamification.ts`, `src/stores/useAppStore.ts`

#### XP per Aktivitas (Bab 7)
```typescript
const ACTIVITY_XP_BAB7: Record<string, number> = {
  'ap-k7-02': 80,
  'ap-k7-03': 110,
  'ap-k7-04': 140,
  'ap-k7-08': 170,
  'ap-k7-08-u': 170,
}
```

#### Level berdasarkan Total XP
```
Level 1:   0 - 74 XP
Level 2:  75 - 199 XP
Level 3: 200 - 299 XP
Level 4: 300 - 399 XP
Level 5: 400+ XP
```

#### Mode Gamified vs Non-Gamified
- **Gamified**: Tampilkan GamificationHeader (level, XP bar, badges), quick stats di dashboard, achievements section, label "🎮 Halo, [nama]!"
- **Non-Gamified**: Header minimalis tanpa elemen game, label "📚 Halo, [nama]!", tidak ada XP/level/badge

#### Badges (Achievement)
| Badge | Nama | Syarat |
|-------|------|--------|
| 🎯 | First Pattern | Selesaikan pola pertama |
| 🏆 | Pattern Master | Selesaikan semua level pola |
| 🚀 | First Program | Jalankan program pertama |
| ⭐ | Loop Expert | Gunakan loop dalam program |

---

## 12. Aktivitas Pembelajaran

### 12.1 Bead Pattern Activity (Bab 2)
**File:** `src/components/activities/BeadPatternActivity.tsx`

Aktivitas drag-and-drop manik-manik menggunakan **@dnd-kit**:
- Pattern level dengan slot kosong di tengah urutan
- Warna manik: `red`, `blue`, `green`, `yellow`, `purple`, `orange`
- Siswa drag manik dari palet ke slot kosong
- Feedback langsung: benar/salah
- Multiple level dengan tingkat kesulitan easy/medium/hard
- Reward XP saat selesai (hanya gamified)

Komponen internal:
- `Bead` — tampilan manik-manik (circle berwarna)
- `DraggableBead` — manik yang bisa di-drag
- `DroppableSlot` — slot yang menerima drop
- `BeadPatternActivity` — orchestrator dengan logika level

### 12.2 Visual Stage (Sprite Kucing)
**File:** `src/components/stage/VisualStage.tsx`

Canvas berbasis **React Konva** dengan:
- **CatSprite** — sprite kucing digambar dengan Konva shapes (Rect, Circle, Line)
  - Warna: oranye `#FF9500`
  - Animasi: 2 kostum (mulut terbuka/tertutup)
  - Web Audio API untuk suara "meow" sintetis
- **Eksekusi perintah**: `executeCommands(commands: ExecutionCommand[])`
  - Animasi sekuensial: move, turn, wait, repeat, forever, bounce, dll.
- **Grid**: 400×400 pixel (default)
- Sprite mulai di posisi (200, 200), hadap atas

Interface yang diekspos via `useImperativeHandle`:
```typescript
interface VisualStageRef {
  executeCommands(commands: ExecutionCommand[]): void
  stopExecution(): void
  resetStage(): void
}
```

### 12.3 Blockly Visual Programming Editor
**File:** `src/components/blockly/BlocklyWorkspace.tsx`

Wrapper untuk **Blockly** v11:
- Inject Blockly ke `<div>` dengan toolbox kustom
- Auto-detect mobile (disable scrollbars, ukuran snap berbeda)
- Generate JavaScript code dari workspace → parse ke `ExecutionCommand[]`
- Event listener `BLOCK_CHANGE` untuk update real-time
- WebView mode: toolbox lebih sederhana

Interface diekspos:
```typescript
interface BlocklyWorkspaceRef {
  clear(): void
  undo(): void
  redo(): void
  getBlockCount(): number
  hasCode(): boolean
  resize(): void
  toggleToolbox(): boolean
}
```

### 12.4 AP Activities (ap-k7-02, 03, 04)
**File:** `src/features/learning-modules/APActivityPage.tsx`

Setiap aktivitas punya konfigurasi:
- Title, icon, challenge, objective, tips
- Menggunakan Blockly + VisualStage
- Tab Editor/Output
- Tombol Run, Reset, Undo, Toggle Toolbox
- "Submit Jawaban" → log ke Supabase + kirim ke native (jika WebView) + unlock progress

### 12.5 Robot Manual Page (ap-k7-08)
**File:** `src/features/learning-modules/RobotManualPage.tsx`

Aktivitas khusus: **Grid 10×10** dengan 4 sprite warna-warni:
- Si Merah (A9, arah kanan)
- Si Pink (B1, arah atas)
- Si Hijau (H1, arah atas)
- Si Kuning (J10, arah bawah)

Tujuan: navigasikan semua sprite ke finish (kolom H, baris G) menggunakan blok robot kustom. Visualisasi dengan **React Konva**.

---

## 13. Blockly Custom Blocks

**File:** `src/components/blockly/blocks/customBlocks.ts`

Semua blok dalam **Bahasa Indonesia**, terinspirasi dari Scratch:

| Block ID | Label | Kategori | Fungsi |
|----------|-------|----------|--------|
| `gerak_maju` | 🚀 Gerak Maju N langkah | Gerakan (biru) | Move forward |
| `putar_kanan` | ↪️ Putar Kanan N derajat | Gerakan (biru) | Turn right |
| `putar_kiri` | ↩️ Putar Kiri N derajat | Gerakan (biru) | Turn left |
| `kejadian_mulai` | 🚩 Ketika Bendera Hijau diklik | Event (kuning) | Start event (hat block) |
| `kontrol_ulangi` | 🔁 Ulangi N kali | Kontrol (oranye) | Repeat loop |
| `tunggu` | ⏱️ Tunggu N detik | Kontrol (oranye) | Wait/delay |
| `selamanya` | ♾️ Selamanya | Kontrol (oranye) | Forever loop |
| `ubah_x` | ➡️ Ubah X sebesar N | Gerakan (biru) | Change X |
| `ubah_y` | ⬆️ Ubah Y sebesar N | Gerakan (biru) | Change Y |
| `pergi_ke` | 📍 Pergi ke X,Y | Gerakan (biru) | Go to position |
| `kostum_berikutnya` | 👗 Kostum Berikutnya | Penampilan (hijau) | Next costume |
| `putar_suara` | 🔊 Putar Suara | Suara (merah muda) | Play sound |
| `pantulan_tepi` | 🔀 Pantul jika di Tepi | Gerakan (biru) | Bounce on edge |
| `jika_di_tepi` | 🔀 Jika di Tepi | Kontrol (oranye) | If at edge |
| `jika_tidak_di_tepi` | 🚫 Jika Tidak di Tepi | Kontrol (oranye) | If not at edge |

**Code generator** untuk setiap blok menghasilkan JavaScript yang di-parse menjadi `ExecutionCommand[]` discriminated union.

**Robot Blocks** (`robotBlocks.ts`) — blok khusus untuk Robot Manual:
- `robot_maju` — maju N kotak
- `robot_kanan` — putar 90° kanan
- `robot_kiri` — putar 90° kiri

---

## 14. React Native WebView Bridge

**File:** `src/lib/bridge.ts`

Aplikasi ini di-embed dalam aplikasi React Native melalui `WebView`. Komunikasi dua arah:

### Web → Native (postMessage)
```typescript
type BridgeMessage =
  | { type: 'ACTIVITY_COMPLETE'; data: { score: number; timeSpent: number } }
  | { type: 'UPDATE_XP'; data: { amount: number } }
  | { type: 'LOG_DEBUG'; data: { message: string } }

sendToNative(message: BridgeMessage)
// Menggunakan: window.ReactNativeWebView.postMessage(JSON.stringify(message))
```

### Native → Web (window globals yang diinjeksikan sebelum load)
```javascript
window.__IS_EMBEDDED__ = true          // Tanda bahwa berjalan di WebView
window.__NATIVE_AUTH_TOKEN__ = "jwt"   // Token Supabase dari native
window.__IS_GAMIFIED__ = true | false  // Mode gamifikasi dari native
```

### Deteksi WebView
```typescript
const isWebView = () => typeof window !== 'undefined' && !!window.ReactNativeWebView
```

### Routes Embedded
- `/embed/chapter7` — Chapter 7 tanpa auth guard
- `/embed/ap-k7-02` sampai `/embed/ap-k7-08` — Aktivitas individual

---

## 15. Alur Penelitian & Desain Crossover

### Inisialisasi Progress
Saat user pertama kali login dan profil dibuat, `initializeUserProgress()` membuat 8 baris `user_progress`:

```
pretest_chapter2    → unlocked   (bisa dikerjakan pertama kali)
chapter2            → locked
posttest_chapter2   → locked
questionnaire_chapter2 → locked
pretest_chapter7    → locked
chapter7            → locked
posttest_chapter7   → locked
questionnaire_chapter7 → locked
```

### Alur Unlock Berurutan
```
[Pre-test Bab 2 selesai]
  → unlock chapter2

[Chapter 2 (Bead Activity) selesai]
  → unlock posttest_chapter2

[Post-test Bab 2 selesai]
  → unlock questionnaire_chapter2

[Kuesioner Bab 2 selesai]
  → unlock pretest_chapter7

[Pre-test Bab 7 selesai]
  → unlock chapter7

[Chapter 7 selesai (semua aktivitas AP)]
  → unlock posttest_chapter7

[Post-test Bab 7 selesai]
  → unlock questionnaire_chapter7
```

### Crossover Assignment
| Grup | Chapter 2 | Chapter 7 |
|------|-----------|-----------|
| A | 🎮 Gamified | 📝 Non-Gamified |
| B | 📝 Non-Gamified | 🎮 Gamified |

Logic implementasi di `MainLayout.tsx`:
```typescript
if (path.startsWith('/chapter2')) setGamificationMode(group === 'A')
if (path.startsWith('/chapter7')) setGamificationMode(group === 'B')
```

---

## 16. Instrumen Pengukuran

### 16.1 Pre-test & Post-test
- Soal multiple choice (A/B/C/D) disimpan di tabel `questions`
- Dikelola admin melalui `/admin/questions`
- Hasil disimpan ke `test_results` dengan:
  - `score` = jumlah jawaban benar
  - `total` = total soal
  - `answers` = record mapping question_id → pilihan jawaban
  - `time_spent_seconds` = durasi pengerjaan

### 16.2 Kuesioner RIMMS (Reduced Instructional Materials Motivation Survey)
Berdasarkan **model ARCS** (Attention, Relevance, Confidence, Satisfaction) — 12 item, skala Likert 1-5:

| Item | Dimensi | Pernyataan |
|------|---------|-----------|
| 1-3 | Perhatian (Attention) | Materi menarik, ingin terus belajar, variasi aktivitas |
| 4-6 | Relevansi (Relevance) | Berhubungan dengan yang diketahui, manfaat nyata, sesuai kebutuhan |
| 7-9 | Percaya Diri (Confidence) | Yakin bisa, tidak terlalu sulit, merasa mampu menguasai |
| 10-12 | Kepuasan (Satisfaction) | Merasa puas, menikmati proses, ingin terus belajar |

### 16.3 Activity Logs (Data Otomatis)
Hook `useTimeTracker` secara otomatis mencatat:
- `activity_name` — nama aktivitas
- `time_spent_seconds` — durasi
- `attempt_count` — jumlah percobaan
- `score` — skor (jika ada)
- `completed` — boolean apakah berhasil diselesaikan

---

## 17. Export Data CSV

**File:** `src/lib/exportUtils.ts`

Admin dapat mengunduh data penelitian dalam format CSV:

```typescript
arrayToCsv<T>(data: T[], columns: { key: keyof T; label: string }[])
downloadCsv(csvContent: string, filename: string)
formatSeconds(seconds: number): string  // e.g., "2m 30s", "1h 5m"
```

Data yang dapat diekspor dari Admin Dashboard:
- **Data Siswa** — nama, email, grup, XP, level, badges, aktivitas selesai
- **Activity Logs** — semua log aktivitas
- **Hasil Test** — semua hasil pre/post-test
- **Kuesioner** — semua jawaban RIMMS

File CSV menggunakan BOM (`﻿`) untuk kompatibilitas Excel.

---

## 18. Environment Variables

**File:** `.env.example`

```env
VITE_SUPABASE_URL=https://[project-id].supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

Variabel diakses via `import.meta.env.VITE_SUPABASE_URL` (Vite convention).

> Buat file `.env` dari `.env.example` dan isi dengan nilai project Supabase Anda.

---

## 19. Cara Menjalankan

### Prerequisites
- Node.js 18+
- Supabase project (dengan schema dari `supabase/schema.sql`)

### Development
```bash
# Install dependencies
npm install

# Copy dan isi environment variables
cp .env.example .env
# Edit .env dengan URL dan key Supabase Anda

# Jalankan dev server
npm run dev
# → http://localhost:5173
```

### Build & Preview
```bash
# Build untuk production
npm run build

# Preview build lokal
npm run preview
```

### Lint
```bash
npm run lint
```

### Setup Database
1. Buka Supabase Dashboard → SQL Editor
2. Jalankan isi file `supabase/schema.sql`
3. Jalankan file migration di `supabase/migrations/`

### Deploy ke Vercel
Project sudah dikonfigurasi untuk Vercel (`vercel.json` dengan SPA rewrite rules). Cukup connect repository ke Vercel dan set environment variables di dashboard Vercel.

### Akun Admin
Buat akun dengan email `admin@gmail.com` di Supabase Authentication, lalu gunakan email tersebut untuk login ke `/admin`.

---

*Dokumentasi ini dibuat otomatis dari analisis source code project. Terakhir diperbarui: 2026-05-13.*
