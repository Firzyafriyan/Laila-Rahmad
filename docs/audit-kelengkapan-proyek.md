# Audit Kelengkapan Proyek — Undangan Pernikahan Laila & Rahmad

Dokumen ini merangkum hasil penyelidikan menyeluruh terhadap seluruh file sumber, konfigurasi, aset di `public/`, serta kesesuaiannya dengan spesifikasi pada [PRD.md](../PRD.md).

---

## Ringkasan Status Saat Ini

Secara tampilan utama (*frontend static*), struktur halaman inti sudah terbangun menggunakan **Astro + Tailwind CSS** dan mencakup:
- **Cover / Opening Gate** (`CoverGate.astro`) dengan personalisasi tamu `?to=...`
- **Desktop Split-Screen** (`DesktopLeftPanel.astro`) & layout mobile terpusat (`index.astro`)
- **Hero & Kutipan Q.S. Ar-Rum: 21** (`HeroSection.astro`)
- **Profil Mempelai** (`CoupleSection.astro`)
- **Countdown Real-time** (`CountdownSection.astro`)
- **Jadwal Akad & Resepsi + Google Calendar** (`EventsSection.astro`)
- **Amplop Digital (Bank Mandiri & ShopeePay) + Copy** (`DigitalGiftSection.astro`)
- **Form RSVP & Ucapan + Pagination** (`RsvpSection.astro`)
- **Footer + Modal Generator Link Tamu & Floating Music/Nav** (`ClosingFooter.astro`, `FloatingControls.astro`)

Namun, terdapat beberapa bagian penting yang **belum lengkap**, **masih bersifat sementara/placeholder**, atau **belum siap untuk produksi**.

---

## 1. Fitur Inti & Data Konten yang Belum Lengkap (Mengacu ke `PRD.md`)

### 1.1. Penyimpanan RSVP & Daftar Tamu (Sudah Terhubung ke Neon Postgres)
- **Lokasi:** `src/lib/db.ts`, `src/pages/api/wishes.ts`, `src/pages/api/guests.ts`, `src/scripts/invitation.ts`, dan `src/scripts/admin.ts`.
- **Status:** Sudah terintegrasi dengan **Neon Postgres** (`@neondatabase/serverless` + `@astrojs/vercel`) dengan pembuatan tabel otomatis (`guests`, `wishes`, `admin_settings`).
- **Tindak Lanjut:** Pastikan environment variable `DATABASE_URL` (dan opsional `ADMIN_PIN`) sudah diisi di **Vercel Environment Variables** (atau `.env` lokal) agar mode database aktif (jika `DATABASE_URL` kosong, RSVP memakai fallback `localStorage`).

### 1.2. Tautan Google Maps Masih Berupa Pencarian Umum
- **Lokasi:** `src/data/weddingData.ts` (`events[0].mapsUrl` dan `events[1].mapsUrl`).
- **Temuan:** Kedua acara masih memakai URL pencarian teks umum:
  `https://www.google.com/maps/search/?api=1&query=Dusun+Kauman+Puger+Kulon+Puger+Jember`
- **Dampak:** Belum mengarah ke pin/koordinat akurat Kediaman Bapak Moh. Sholeh sehingga berisiko membuat tamu bingung menemukan titik rumah.

### 1.3. Poin Konfirmasi di `PRD.md` Bagian 7 yang Masih Berupa Asumsi
Beberapa item di `PRD.md` bagian 7 belum terselesaikan secara definitif di `src/data/weddingData.ts`:
1. **Nama panggilan mempelai pria:** Saat ini memakai `"Rahmad"` (`WEDDING_DATA.groom.shortName`), sementara PRD mencatat perlunya konfirmasi antara **"Laila & Rahmad"** atau **"Laila & Dony"**.
2. **Jam Resepsi vs Target Countdown/Kalender:** `timeDisplay` tertulis `"Jam Bebas"`, sedangkan `resepsiTargetIso` diisi `"2026-12-15T09:00:00+07:00"` dan rentang Google Calendar diisi `20261215T020000Z`–`20261215T140000Z` (09.00–21.00 WIB).
3. **Section Opsional PRD (Belum Ada di `src/components/` & `src/pages/index.astro`):**
   - **Love Story** (PRD section 06) — belum dibuat.
   - **Galeri Foto + Lightbox** (PRD section 07) — belum dibuat (padahal sudah ada aset `public/images/couple-photo.jpg`).
   - **Live Streaming** (PRD section 08) — belum dibuat.
4. **Tautan Media Sosial Mempelai:** PRD section 03 mencantumkan opsi tautan Instagram pada profil mempelai, tetapi field maupun UI-nya belum ada di `weddingData.ts` dan `CoupleSection.astro`.
5. **Simpan ke Kalender `.ics`:** `EventsSection.astro` dan `src/utils/urlGuest.ts` (`buildGoogleCalendarUrl`) baru mendukung Google Calendar web; belum ada unduhan file `.ics` untuk pengguna Apple Calendar / iOS atau Outlook.

---

## 2. Kekurangan Aset Media (`public/`)

### 2.1. Aset Gambar yang Tidak Terpakai & Belum Dioptimasi
Hasil pemeriksaan folder `public/images/` dan pemakaiannya di `src/`:
| File | Dimensi & Ukuran | Status Penggunaan |
| :--- | :--- | :--- |
| `couple-close.jpg` | 1000×1250 (236.5 KB) | Dipakai di `CoverGate`, `DesktopLeftPanel`, `HeroSection` (2×), dan `og:image` |
| `cover-blue-botanical.jpg` | 896×1200 (919.2 KB) | Dipakai di `CoverGate` dan `DesktopLeftPanel` (ukuran file masih cukup besar untuk mobile) |
| `floral-ornaments-overlay.webp` | 135.5 KB | Dipakai di `HeroSection` dan `FloralBackdrop` (seluruh section) |
| `couple-photo.jpg` | 1200×1800 (306.8 KB) | **Tidak dipakai di mana pun** di `src/` |
| `floral-light-bg.jpg` | 896×1200 (719.5 KB) | Dipakai di `FloralBackdrop` (section terang; ukuran file masih dapat dikompres ke WebP) |

Catatan tambahan:
- `CoupleSection.astro` saat ini baru menampilkan kotak inisial (`L` dan `R`), belum memakai foto masing-masing mempelai atau `couple-photo.jpg`.
- **Favicon / App Icon (Sudah Ditambahkan):** Menggunakan `public/logo-mark.png` yang terhubung di `src/layouts/Layout.astro`.

### 2.2. Musik Latar (Sudah Diperbarui)
- **Lokasi:** `public/audio/asmalibrasi.mp3` (menggantikan placeholder lama `wedding-ambient.wav`)
- **Status:** Sudah menggunakan lagu **Soegi Bornean - Asmalibrasi** berdurasi 4:15 (~3.89 MB, format `.mp3`) yang terhubung di `src/data/weddingData.ts`.
- **Catatan:** File audio ~3.89 MB cukup ringan untuk web, namun untuk target jaringan seluler yang lambat dapat dipertimbangkan pengaktifan `preload="metadata"` pada tag `<audio>` di `src/pages/index.astro` agar halaman terbuka lebih cepat sebelum tombol *"Buka Undangan"* ditekan.

---

## 3. Kekurangan Teknis, SEO, & UX

### 3.1. Meta Tag Open Graph (WhatsApp Preview — Sudah Diperbarui)
- **Lokasi:** `src/layouts/Layout.astro` dan `astro.config.mjs`.
- **Status:** `site` di `astro.config.mjs` otomatis membaca `SITE_URL` / `VERCEL_PROJECT_PRODUCTION_URL` (fallback `https://lailarahmad.vercel.app`), serta `Layout.astro` sudah menghasilkan `og:image`, `og:image:secure_url`, `og:image:width`, `og:image:height`, `og:url`, `twitter:card`, dan `<link rel="canonical">` absolut.

### 3.2. Detail UX & Interaksi JavaScript (`src/scripts/invitation.ts`)
1. **Generator Link Tamu (Sudah Dipindah ke `/admin`):** Tombol & modal generator link sudah dihapus dari `ClosingFooter.astro` dan dipindahkan ke `src/pages/admin.astro` dengan PIN akses (`PUBLIC_ADMIN_PIN`) serta tag `noindex, nofollow`.
2. **Feedback Gagal Salin Clipboard:** Pada `initDigitalGift`, jika `copyToClipboard()` mengembalikan `false`, fungsi langsung `return` tanpa memberi umpan balik/peringatan kepada pengguna.
3. **Penguncian Scroll & Hash Navigation:** `initCoverAndAudio` hanya mengatur `document.body.style.overflow = "hidden"`, belum mengunci `document.documentElement` dan belum menangani kasus jika pengguna membuka URL dengan hash (misal `/#acara`) sebelum `CoverGate` dibuka.
4. **Sinkronisasi Highlight Navigasi Bawah:** `CountdownSection.astro` dan `ClosingFooter.astro` tidak memiliki `id` target di `navItems` (`FloatingControls.astro`), sehingga saat pengguna berada di section tersebut, indikator menu aktif di bottom bar tetap bertahan di section sebelumnya.
5. **Angka Awal RSVP di HTML Statis (Sudah Diperbaiki):** `RsvpSection.astro` sudah memakai nilai awal `0` untuk `#hadir-count` dan `#tidak-hadir-count`.

---

## 4. Infrastruktur Proyek, Tooling, & Dokumentasi

1. **Dependensi Lokal (Sudah Terinstal & Build Terverifikasi):** `npm install` sudah dijalankan, `npx tsc --noEmit` lulus tanpa error, dan `npm run build` berhasil membangun `/index.html` ke `dist/`.
2. **Belum Ada Type-Check, Linter, & Test:**
   - `package.json` hanya memiliki script `dev`, `start`, `build`, dan `preview`.
   - Belum ada `@astrojs/check` / script `astro check`, linter (`eslint`/`biome`), formatter (`prettier`), maupun automated test (misalnya untuk `src/utils/urlGuest.ts` dan alur RSVP).
3. **Halaman 404 (`src/pages/404.astro` — Sudah Ditambahkan):** Tersedia halaman fallback bertema biru dengan tombol kembali ke `/`.
4. **Belum Ada `README.md`:**
   - Belum ada dokumentasi cara instalasi, konfigurasi konten (`weddingData.ts`), penggantian aset, dan langkah *deployment* (Vercel/Netlify/Cloudflare Pages).
   - `.env.example` sudah ditambahkan untuk `DATABASE_URL` dan `ADMIN_PIN`.

---

## Prioritas Tindak Lanjut yang Disarankan

1. **Prioritas Tinggi (Wajib Sebelum Disebar ke Tamu):**
   - Isi `DATABASE_URL` Neon Postgres (dan `ADMIN_PIN`) di **Vercel Project Settings → Environment Variables**.
   - Ganti `mapsUrl` Akad & Resepsi dengan link pin/koordinat Google Maps lokasi sebenarnya.
   - Konfirmasi final ke mempelai: nama panggilan (`Rahmad` vs `Dony`), jam pasti Resepsi, dan keputusan section opsional (Galeri Foto / Love Story / Live Streaming).
2. **Prioritas Menengah (Kualitas & Pengalaman Pengguna):**
   - Manfaatkan atau hapus aset tak terpakai (`couple-photo.jpg`) serta kompres ulang gambar latar (`floral-light-bg.jpg`, `cover-blue-botanical.jpg`) ke format WebP.
   - Tambahkan unduhan kalender `.ics` untuk pengguna iOS/Apple Calendar serta fallback error clipboard.
3. **Prioritas Pendukung (Maintenance & Build):**
   - Tambahkan `README.md` serta script `astro check` / unit test sederhana.
