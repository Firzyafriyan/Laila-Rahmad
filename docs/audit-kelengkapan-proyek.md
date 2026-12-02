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

### 1.1. Penyimpanan RSVP & Ucapan Masih Lokal (`localStorage`)
- **Lokasi:** `src/scripts/invitation.ts` (`STORAGE_KEY = "laila_rahmad_wishes_v1"`, `initRsvp`) dan `src/data/weddingData.ts` (`INITIAL_WISHES`).
- **Temuan:** Ucapan dan konfirmasi kehadiran hanya disimpan di `localStorage` perangkat pengirim dan menggunakan 3 data awal (*seed*) statis (`"Mbak Ella"`, `"Keluarga Besar Puger"`, `"Sahabat Kampus"`).
- **Dampak:** Ucapan dari satu tamu **tidak terlihat oleh tamu lain**, dan mempelai tidak memiliki rekap data RSVP terpusat secara online (sesuai rekomendasi Opsi A di `PRD.md` bagian 6: Supabase / Firebase Firestore / Vercel KV / Neon Postgres).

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

### 3.1. Meta Tag Open Graph (WhatsApp Preview) Belum Siap Produksi
- **Lokasi:** `src/layouts/Layout.astro` (baris 32) dan `astro.config.mjs`.
- **Temuan:**
  - `<meta property="og:image" content="/images/couple-close.jpg" />` masih memakai **path relatif**, bukan URL absolut (`https://...`), sehingga preview gambar di WhatsApp/Telegram/Facebook berisiko tidak muncul.
  - `astro.config.mjs` belum memiliki properti `site` untuk membentuk canonical URL dan OG URL absolut.
  - Belum ada tag `og:url`, `og:image:width`, `og:image:height`, `twitter:card`, dan `<link rel="canonical">`.

### 3.2. Detail UX & Interaksi JavaScript (`src/scripts/invitation.ts`)
1. **Akses Generator Link Tamu Publik:** Tombol **"Buat Link Tamu (?to=)"** (`#open-link-modal-btn` di `ClosingFooter.astro`) tampil untuk semua tamu undangan di bagian footer, bukan dipisahkan ke halaman khusus admin/mempelai (misalnya `/buat-link` seperti yang disebutkan di PRD bagian 5 poin 5).
2. **Penutupan Modal Generator Link:** `#guest-link-modal` hanya bisa ditutup via tombol `X` (`#close-link-modal-btn`), belum mendukung tombol `Escape` atau klik area backdrop.
3. **Feedback Gagal Salin Clipboard:** Pada `initDigitalGift` dan `initGuestLinkModal`, jika `copyToClipboard()` mengembalikan `false`, fungsi langsung `return` tanpa memberi umpan balik/peringatan kepada pengguna.
4. **Penguncian Scroll & Hash Navigation:** `initCoverAndAudio` hanya mengatur `document.body.style.overflow = "hidden"`, belum mengunci `document.documentElement` dan belum menangani kasus jika pengguna membuka URL dengan hash (misal `/#acara`) sebelum `CoverGate` dibuka.
5. **Sinkronisasi Highlight Navigasi Bawah:** `CountdownSection.astro` dan `ClosingFooter.astro` tidak memiliki `id` target di `navItems` (`FloatingControls.astro`), sehingga saat pengguna berada di section tersebut, indikator menu aktif di bottom bar tetap bertahan di section sebelumnya.
6. **Angka Awal RSVP di HTML Statis:** `RsvpSection.astro` menulis nilai awal `2` (`#hadir-count`) dan `1` (`#tidak-hadir-count`) secara hardcoded di HTML yang baru ditimpa setelah JavaScript selesai dieksekusi.

---

## 4. Infrastruktur Proyek, Tooling, & Dokumentasi

1. **Dependensi Lokal (Sudah Terinstal & Build Terverifikasi):** `npm install` sudah dijalankan, `npx tsc --noEmit` lulus tanpa error, dan `npm run build` berhasil membangun `/index.html` ke `dist/`.
2. **Belum Ada Type-Check, Linter, & Test:**
   - `package.json` hanya memiliki script `dev`, `start`, `build`, dan `preview`.
   - Belum ada `@astrojs/check` / script `astro check`, linter (`eslint`/`biome`), formatter (`prettier`), maupun automated test (misalnya untuk `src/utils/urlGuest.ts` dan alur RSVP).
3. **Belum Ada Halaman 404 (`src/pages/404.astro`):** Jika tautan salah ketik, belum ada halaman fallback yang mengarahkan kembali ke undangan.
4. **Belum Ada `README.md` & `.env.example`:**
   - Belum ada dokumentasi cara instalasi, konfigurasi konten (`weddingData.ts`), penggantian aset, dan langkah *deployment* (Vercel/Netlify/Cloudflare Pages).
   - `.gitignore` sudah mencantumkan pengecualian `!.env.example`, namun file `.env.example` belum dibuat (akan dibutuhkan saat integrasi database RSVP).

---

## Prioritas Tindak Lanjut yang Disarankan

1. **Prioritas Tinggi (Wajib Sebelum Disebar ke Tamu):**
   - Putuskan & integrasikan backend RSVP/Ucapan online (misal Supabase / Neon / Firebase) menggantikan `localStorage`, lalu bersihkan `INITIAL_WISHES` dummy.
   - Ganti `mapsUrl` Akad & Resepsi dengan link pin/koordinat Google Maps lokasi sebenarnya.
   - Konfirmasi final ke mempelai: nama panggilan (`Rahmad` vs `Dony`), jam pasti Resepsi, dan keputusan section opsional (Galeri Foto / Love Story / Live Streaming).
   - Lengkapi `site` di `astro.config.mjs` dan ubah `og:image` menjadi URL absolut.
2. **Prioritas Menengah (Kualitas & Pengalaman Pengguna):**
   - Manfaatkan atau hapus aset tak terpakai (`couple-photo.jpg`) serta kompres ulang gambar latar (`floral-light-bg.jpg`, `cover-blue-botanical.jpg`) ke format WebP.
   - Pindahkan Generator Link Tamu ke halaman terpisah `/buat-link` agar tidak muncul di footer tamu.
   - Tambahkan unduhan kalender `.ics` untuk pengguna iOS/Apple Calendar dan perbaiki UX modal (`Escape` / backdrop click) serta fallback error clipboard.
3. **Prioritas Pendukung (Maintenance & Build):**
   - Tambahkan `README.md`, `src/pages/404.astro`, serta script `astro check` / unit test sederhana.
