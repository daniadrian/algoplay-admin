# Computational Thinking Learning Platform

Aplikasi web pembelajaran interaktif untuk melatih kemampuan Computational Thinking (Berpikir Komputasional) siswa, dikembangkan sebagai instrumen penelitian skripsi dengan desain eksperimen crossover (gamifikasi vs non-gamifikasi).

## Daftar Isi

- [Latar Belakang](#latar-belakang)
- [Fitur Utama](#fitur-utama)
- [Teknologi yang Digunakan](#teknologi-yang-digunakan)
- [Struktur Proyek](#struktur-proyek)
- [Prasyarat](#prasyarat)
- [Instalasi](#instalasi)
- [Konfigurasi Environment Variable](#konfigurasi-environment-variable)
- [Menjalankan Proyek](#menjalankan-proyek)
- [Skrip yang Tersedia](#skrip-yang-tersedia)
- [Basis Data](#basis-data)
- [Deployment](#deployment)
- [Catatan Keamanan](#catatan-keamanan)
- [Lisensi](#lisensi)

## Latar Belakang

Proyek ini dibangun untuk mendukung penelitian eksperimen mengenai efektivitas elemen gamifikasi dalam pembelajaran Computational Thinking. Aplikasi menyediakan modul pembelajaran interaktif berbasis pola visual dan pemrograman blok, dilengkapi mekanisme pengumpulan data aktivitas belajar (waktu pengerjaan, jumlah percobaan, skor tes, dan hasil kuesioner) untuk keperluan analisis penelitian.

Aplikasi ini juga dapat diakses dalam mode tersemat (embedded) melalui WebView aplikasi mobile, di samping mode akses reguler melalui browser.

## Fitur Utama

- Autentikasi pengguna melalui email/password dan Google OAuth (Supabase Auth)
- Modul pembelajaran pola visual berbasis canvas (drag and drop)
- Modul pemrograman visual berbasis blok menggunakan Blockly
- Simulasi eksekusi program pada panggung visual (sprite/robot)
- Sistem gamifikasi: XP, level, dan badge/pencapaian
- Tes evaluasi dan kuesioner per bab pembelajaran
- Pencatatan waktu dan progres aktivitas belajar untuk kebutuhan analisis data
- Panel admin untuk manajemen pengguna, bank soal, dan pemantauan log aktivitas
- Ekspor data hasil penelitian
- Dukungan mode tersemat (embedded) untuk integrasi dengan aplikasi mobile

## Teknologi yang Digunakan

**Frontend**
- React 18 + TypeScript
- Vite
- Tailwind CSS
- React Router v6
- Zustand (state management)

**Interaksi & Visualisasi**
- Blockly (pemrograman visual berbasis blok)
- React Konva / Konva (canvas dan animasi)
- DnD Kit (drag and drop)

**Backend & Basis Data**
- Supabase (PostgreSQL, Authentication, Row Level Security)

**Deployment**
- Vercel

## Struktur Proyek

Proyek mengikuti pola arsitektur berbasis lapisan (model-view-controller):

```
src/
├── controllers/     # Logic layer (custom hooks) yang menjembatani view dan model
├── models/
│   ├── entities/     # Definisi struktur data domain
│   └── repositories/ # Lapisan akses data ke Supabase
├── views/
│   ├── components/   # Komponen UI yang dapat digunakan ulang
│   └── screens/      # Halaman/screen aplikasi
├── stores/          # Global state management (Zustand)
├── libs/            # Konfigurasi klien pihak ketiga (Supabase, bridge WebView)
├── types/           # Definisi tipe TypeScript
└── utils/           # Fungsi utilitas

supabase/
├── schema.sql       # Skema basis data awal
└── migrations/      # Riwayat migrasi basis data
```

## Prasyarat

- Node.js versi 18 atau lebih baru
- npm
- Akun dan proyek Supabase yang telah dikonfigurasi (Authentication dan tabel sesuai `supabase/schema.sql`)

## Instalasi

1. Clone repository

   ```bash
   git clone <repository-url>
   cd skrispi
   ```

2. Instal dependensi

   ```bash
   npm install
   ```

## Konfigurasi Environment Variable

Salin berkas `.env.example` menjadi `.env`, lalu isi dengan kredensial proyek Supabase milik Anda sendiri:

```bash
cp .env.example .env
```

Variabel yang dibutuhkan:

| Variabel | Deskripsi |
|---|---|
| `VITE_SUPABASE_URL` | URL proyek Supabase |
| `VITE_SUPABASE_ANON_KEY` | Anon/public key proyek Supabase |

Berkas `.env` tidak disertakan dalam version control (lihat `.gitignore`). Jangan pernah membagikan kredensial produksi Anda di tempat publik.

## Menjalankan Proyek

```bash
npm run dev
```

Aplikasi akan berjalan pada mode pengembangan menggunakan Vite (URL lokal akan ditampilkan pada terminal).

## Skrip yang Tersedia

| Perintah | Deskripsi |
|---|---|
| `npm run dev` | Menjalankan server pengembangan |
| `npm run build` | Melakukan type-check dan build aplikasi untuk produksi |
| `npm run lint` | Menjalankan ESLint untuk pemeriksaan kualitas kode |
| `npm run preview` | Menjalankan preview lokal dari hasil build produksi |

## Basis Data

Skema basis data awal tersedia pada [supabase/schema.sql](supabase/schema.sql), mencakup tabel profil pengguna, log aktivitas, statistik gamifikasi, hasil tes, dan kuesioner. Perubahan skema selanjutnya dikelola melalui berkas pada direktori `supabase/migrations/`.

Basis data menerapkan Row Level Security (RLS) sehingga setiap pengguna hanya dapat mengakses data miliknya sendiri.

## Deployment

Proyek dikonfigurasi untuk deployment sebagai Single Page Application pada Vercel (lihat `vercel.json`). Pastikan environment variable pada [Konfigurasi Environment Variable](#konfigurasi-environment-variable) telah diatur pada dashboard platform hosting sebelum melakukan deployment.

## Catatan Keamanan

Repository ini bersifat publik. Detail konfigurasi sensitif seperti kredensial akun, hak akses administratif, dan data peserta penelitian sengaja tidak didokumentasikan di sini. Pengaturan tersebut dikelola secara terpisah di luar dokumentasi publik.

## Lisensi

Proyek ini dikembangkan sebagai bagian dari penelitian skripsi. Seluruh hak terkait konten penelitian mengikuti ketentuan institusi terkait. Silakan hubungi pemilik repository untuk pertanyaan mengenai penggunaan ulang kode.
