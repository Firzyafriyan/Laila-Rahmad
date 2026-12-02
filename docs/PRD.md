# Product Requirements Document (PRD)
## Undangan Pernikahan Digital — Lailatul Fitria & Rahmad Dony Suliyanto

---

## 1. Ringkasan Eksekutif & Tujuan Produk

**Nama Produk:** Undangan Pernikahan Digital *The Wedding of Laila & Rahmad*  
**Referensi Utama:** [by.punakawandigital.com/arif-laila/?to=Mbak%20Ella](https://by.punakawandigital.com/arif-laila/?to=Mbak%20Ella)  
**Tema Visual:** **Elegan Romantis — Nuansa Biru (Blue Editorial & Floral)**  
**Target Platform:** Mobile-first Web App (dioptimalkan untuk tautan WhatsApp di smartphone) dengan tampilan *split-screen* pada desktop.

### Tujuan Utama
1. Menyampaikan informasi pernikahan **Lailatul Fitria & Rahmad Dony Suliyanto** secara personal melalui parameter URL `?to=<Nama Tamu>`.
2. Memudahkan tamu mengetahui jadwal **Akad Nikah** (khusus tamu mempelai pria) dan **Resepsi**, lengkap dengan navigasi Google Maps.
3. Memfasilitasi konfirmasi kehadiran (**RSVP**), **Ucapan & Doa Restu**, serta pemberian tanda kasih secara **cashless (Dompet Digital)**.
4. Memberikan pengalaman buka undangan yang berkesan dengan musik latar otomatis, animasi *scroll reveal*, dan estetika tema biru yang rapi.

---

## 2. Analisis Referensi & Arahan Desain (Tema Biru)

Berdasarkan inspeksi langsung pada halaman referensi `by.punakawandigital.com/arif-laila/`, pola pengalaman pengguna (*UX pattern*) yang diadopsi dan diadaptasi ke tema biru adalah:

| Aspek | Pola Referensi | Adaptasi untuk Laila & Rahmad (Tema Biru) |
| :--- | :--- | :--- |
| **Layout Desktop** | *Split-screen*: panel kiri *sticky/fixed* (foto + nama mempelai + kutipan Q.S. Ar-Rum: 21) dan panel kanan *scrollable* seukuran layar mobile. | Tetap menggunakan *split-screen* pada layar `>= 1024px`: panel kiri *sticky* berlatar biru tua/foto *overlay* biru, panel kanan lebar `430px–480px` terpusat. |
| **Layout Mobile** | Satu kolom penuh (`100vw`), *viewport height* dinamis (`--vh`), tanpa *horizontal overflow*. | Sama: *mobile-first* penuh, aman di browser in-app WhatsApp/Instagram. |
| **Opening Gate (Cover)** | Overlay layar penuh terkunci (*scroll lock*) sampai tombol **"Buka Undangan"** ditekan. | Tetap menggunakan *fullscreen locked gate*. Saat diklik: gate terbuka halus ke atas/fade, *scroll* dibuka, dan musik latar mulai diputar. |
| **Ornamen & Estetika** | Gaya vintage floral editorial dengan ornamen bunga di sudut/bingkai dan transisi *fade-scale-up*. | Mengganti nuansa warna krem/merah-maroon referensi menjadi **palet biru harmonis** dengan ornamen bunga biru (*blue hydrangea / dusty blue floral*) dan bingkai lengkung (*arch frame*). |
| **Tipografi** | *Editorial serif* (`Cormorant Garamond`, `Cormorant Upright`) dipadukan *clean sans-serif* (`Montserrat` / `Questrial`). | Menggunakan **Cormorant Garamond** (judul, nama mempelai, angka tanggal) + **Plus Jakarta Sans / Montserrat** (detail jadwal, tombol, formulir). |

### Sistem Warna yang Diusulkan (Blue Theme Palette)
- **Primary Deep Navy:** `#13294B` (latar panel cover/desktop, teks aksen utama, header kartu)
- **Royal / Slate Blue:** `#2B4C7E` (tombol CTA utama, badge hadir, aksen garis/border)
- **Dusty / Powder Blue:** `#5B82B2` & `#DCE8F5` (ornamen sekunder, background section selang-seling, border kartu)
- **Ice White / Soft Cloud:** `#F5F8FC` & `#FFFFFF` (latar konten utama agar nyaman dibaca)
- **Champagne / Soft Gold Accent (opsional tipis):** `#C9A96E` (aksen pemisah/chip kartu ATM/ikon halus agar biru terlihat mewah dan tidak datar)
- **Teks Utama & Sekunder:** `#1B2A4A` (body text) & `#526583` (subteks/caption)

---

## 3. Data Konten Resmi (Source of Truth)

### A. Data Mempelai
1. **Mempelai Wanita:**
   - Nama Lengkap: **Lailatul Fitria**
   - Nama Panggilan: **Laila**
   - Orang Tua: Putri dari **Bapak Moh. Sholeh** & **Ibu Suriati**
2. **Mempelai Pria:**
   - Nama Lengkap: **Rahmad Dony Suliyanto**
   - Nama Panggilan: **Rahmad** *(atau Dony — perlu konfirmasi nama panggilan di judul)*
   - Orang Tua: Putra dari **Bapak Nur Hamid** & **Ibu Selly Marcellina**

### B. Rangkaian Acara
1. **Akad Nikah**
   - Catatan Khusus: *Tamu khusus dari mempelai pria*
   - Hari & Tanggal: **Kamis, 10 Desember 2026**
   - Waktu: **18.00 WIB – Selesai**
   - Lokasi: **Kediaman Bapak Moh. Sholeh**, Dsn. Kauman, Puger Kulon, Puger *(Kab. Jember)*
2. **Resepsi**
   - Hari & Tanggal: **Selasa, 15 Desember 2026**
   - Waktu: **Jam Bebas** *(dapat ditampilkan sebagai "Pukul: Bebas / Seharian" atau sesuai kesepakatan)*
   - Lokasi: **Kediaman Bapak Moh. Sholeh**, Dsn. Kauman, Puger Kulon, Jember

### C. Dompet Digital (Amplop Digital)
1. **BANK MANDIRI**
   - Atas Nama: **LAILATUL FITRIA**
   - Nomor Rekening: `1430027638996`
2. **SHOPEEPAY**
   - Nomor HP: `082330669329`
   - Username / Akun: `fitriaella_`

---

## 4. Arsitektur Halaman & Spesifikasi Section

Mengikuti urutan *flow* pada website referensi, berikut struktur section dari atas ke bawah:

| No | Nama Section | Komponen & Isi Konten | Perilaku / Interaksi |
| :--- | :--- | :--- | :--- |
| **01** | **Cover / Opening Gate** | - Teks pembuka: *"The Wedding of"*<br>- Nama Pasangan: **Laila & Rahmad**<br>- Sapaan tamu: *"Kepada Bapak/Ibu/Saudara/i"*<br>- Nama tamu dinamis dari `?to=...` (contoh: **Mbak Ella**, fallback: *"Tamu Undangan"*)<br>- Tombol CTA: **"Buka Undangan"** | Mengunci *scroll* halaman saat pertama dibuka. Klik tombol membuka *gate* dengan transisi halus, mengaktifkan *scroll*, dan memutar musik latar. |
| **02** | **Hero / Save The Date & Quote** | - Foto utama pasangan (atau ilustrasi/inisial elegan jika belum ada foto)<br>- Judul *"The Wedding of"* — **Laila & Rahmad**<br>- Tanggal highlight: **10 & 15 . 12 . 2026** + label *"Save The Date"*<br>- Kutipan **Q.S. Ar-Rum : 21** beserta artinya | Pada desktop, ringkasan section ini juga tampil tetap (*sticky*) di sisi kiri layar. |
| **03** | **Mempelai (Bride & Groom)** | - Salam pembuka & mukadimah undangan resmi<br>- Kartu profil **Lailatul Fitria** (Putri dari Bapak Moh. Sholeh & Ibu Suriati)<br>- Simbol `&`<br>- Kartu profil **Rahmad Dony Suliyanto** (Putra dari Bapak Nur Hamid & Ibu Selly Marcellina)<br>- Opsional: tautan media sosial (Instagram) | Animasi *fade-in* bergantian saat di-*scroll*. Bingkai foto berbentuk *arch* atau lingkaran beraksen floral biru. |
| **04** | **Save The Date (Countdown Timer)** | - Penghitung mundur real-time: **Hari \| Jam \| Menit \| Detik**<br>- Narasi singkat doa & rasa syukur menanti hari istimewa | Menghitung mundur ke tanggal target (default: **10 Desember 2026, 18:00 WIB**). Jika sudah melewati waktu Akad dan menuju Resepsi, dapat beralih/menampilkan status hari-H. |
| **05** | **Jadwal Acara (Akad & Resepsi)** | - **Kartu 1: Akad Nikah** (badge khusus: *"Tamu khusus dari mempelai pria"*, Kamis 10 Desember 2026, 18.00 WIB, Kediaman Bapak Moh. Sholeh, Dsn. Kauman, Puger Kulon, Puger) + tombol **"Lihat Lokasi"**<br>- **Kartu 2: Resepsi** (Selasa 15 Desember 2026, Jam Bebas, Kediaman Bapak Moh. Sholeh, Dsn. Kauman, Puger Kulon, Jember) + tombol **"Lihat Lokasi"**<br>- Opsional: tombol **"Simpan ke Kalender"** (`.ics` / Google Calendar) | Klik **"Lihat Lokasi"** membuka link Google Maps di tab baru. Kartu dibuat jelas dengan kontras tinggi & hierarki waktu-tempat yang mudah dipindai. |
| **06** | **Love Story** *(Opsional)* | Timeline 3 fase cerita pasangan (misal: *Awal Pertemuan*, *Lamaran*, *Menuju Pernikahan*). | Menggunakan timeline vertikal beraksen garis biru. Dapat diaktifkan jika pasangan menyediakan cerita, atau dinonaktifkan jika tidak diperlukan. |
| **07** | **Galeri Foto** *(Opsional)* | Grid / *carousel* foto prewedding atau potret pasangan. | Klik foto membuka pratinjau *lightbox* layar penuh. Jika belum ada foto, section ini dapat disembunyikan atau diganti bingkai *monogram* biru. |
| **08** | **Live Streaming** *(Opsional)* | Tautan siaran langsung acara (YouTube / Instagram Live) jika tersedia. | Hanya ditampilkan jika memang ada agenda *live streaming*. |
| **09** | **Amplop Digital (Dompet Digital)** | - Judul **"Amplop Digital"** + pesan sopan tanda kasih *cashless*<br>- Tombol pemicu **"Klik disini"** (expand/collapse seperti referensi, atau langsung terbuka)<br>- **Kartu 1 (Bank Mandiri):** desain kartu ATM biru elegan dengan chip, nomor `1430027638996`, a.n. `LAILATUL FITRIA`, tombol **Copy**<br>- **Kartu 2 (ShopeePay):** logo/identitas ShopeePay, nomor `082330669329`, username `fitriaella_`, tombol **Copy** | Klik **Copy** menyalin nomor rekening/HP ke clipboard dan menampilkan notifikasi/perubahan teks **"Tersalin!"** selama 2 detik. |
| **10** | **RSVP & Ucapan Doa Restu** | - Form **"Ucapkan Sesuatu"**: Input Nama Tamu (terisi otomatis dari `?to=` namun bisa diubah), Textarea *"Berikan Ucapan & Doa Restu"*, Pilihan Kehadiran (**Hadir** / **Tidak Hadir**), tombol **Kirim**<br>- Daftar ucapan tamu: Nama, badge status (*Hadir* / *Tidak Hadir*), tanggal & jam kirim, isi ucapan<br>- Kontrol **Pagination** (`← 1 / N →`) seperti referensi | Validasi input tidak kosong. Data ucapan langsung tampil di daftar teratas setelah dikirim. |
| **11** | **Penutup & Footer** | - Kalimat penutup ucapan terima kasih atas kehadiran dan doa restu<br>- Tanda tangan: *"Kami yang berbahagia, Laila & Rahmad"*<br>- Floating widget **Music Player** (Play/Pause) & Opsional **Bottom Quick Nav** | Tombol musik melayang selalu mudah dijangkau di sudut layar. |

---

## 5. Kebutuhan Fungsional Detail

1. **Personalisasi Nama Tamu (`?to=...`)**
   - Membaca query parameter `?to=` dari URL dan melakukan *URL decoding* (contoh: `?to=Mbak%20Ella` -> `Mbak Ella`).
   - Melakukan sanitasi teks (*XSS-safe*) sebelum dirender.
   - Nilai `?to=` juga mengisi nilai default kolom Nama pada form RSVP.
2. **Pemutar Musik Latar (Audio Controller)**
   - Audio tidak diputar sebelum interaksi user (kepatuhan *autoplay policy* browser modern).
   - Otomatis mulai bermain saat user menekan **"Buka Undangan"**.
   - Tombol *floating* Play/Pause beranimasi putar (piringan/ikon musik) untuk mengontrol audio kapan saja, serta jeda otomatis jika tab tidak aktif (opsional).
3. **Salin Rekening / E-Wallet (*One-Tap Copy*)**
   - Menggunakan `navigator.clipboard.writeText` dengan fallback untuk browser lama / WebView WhatsApp.
   - Salin nomor bersih tanpa spasi (`1430027638996` dan `082330669329`).
4. **Open Graph & WhatsApp Link Preview**
   - Menyediakan meta tag `og:title`, `og:description`, dan `og:image` agar ketika tautan dibagikan via WhatsApp, muncul kartu pratinjau bertuliskan *"The Wedding of Laila & Rahmad"* beserta tanggal acara.
5. **Generator Link Tamu (Nilai Tambah untuk Mempelai)** *(opsional / halaman khusus `/buat-link` atau modal)*
   - Memudahkan mempelai mengetik daftar nama tamu dan langsung menyalin teks undangan WhatsApp beserta tautan `?to=Nama%20Tamu`.

---

## 6. Rekomendasi Teknis & Penyimpanan Data RSVP

Karena undangan digital membutuhkan RSVP & Ucapan yang dibaca oleh banyak tamu secara bersamaan, berikut opsi arsitektur yang dapat dipilih:

- **Frontend:** **Astro + Tailwind CSS** (arsitektur statis ringan *zero-framework runtime* untuk *first load* super cepat di jaringan mobile, dipadukan animasi CSS + *IntersectionObserver* halus dan *vanilla TypeScript* untuk interaksi).
- **Penyimpanan RSVP & Ucapan:**
  - **Opsi A (Direkomendasikan untuk produksi):** Backend ringan gratis seperti **Supabase** atau **Firebase Firestore** atau **Vercel KV / Neon Postgres**, sehingga setiap ucapan dari satu tamu langsung tersimpan permanen dan terlihat oleh tamu lain.
  - **Opsi B (Static-only sementara):** Data ucapan tersimpan di `localStorage` + daftar ucapan awal (*seed data*) jika belum ingin menghubungkan database eksternal.

---

## 7. Hal yang Perlu Dikonfirmasi Sebelum Implementasi

Sebelum masuk ke tahap desain visual & penulisan kode, mohon konfirmasi beberapa poin berikut:
1. **Nama Panggilan di Judul:** Apakah menggunakan **"Laila & Rahmad"** atau **"Laila & Dony"**?
2. **Tautan Google Maps:** Apakah alamat Akad & Resepsi berada di titik lokasi yang sama (Kediaman Bapak Moh. Sholeh, Dsn. Kauman, Puger Kulon)? Jika sudah ada link Google Maps atau koordinatnya, mohon dibagikan.
3. **Aset Foto & Musik:**
   - Apakah ada foto pasangan untuk Cover/Hero/Mempelai/Galeri, atau sementara menggunakan konsep *typography + floral ornament* tanpa foto (atau foto placeholder)?
   - Ada lagu khusus yang diinginkan untuk musik latar?
4. **Section Opsional:** Apakah section **Love Story**, **Galeri Foto**, dan **Live Streaming** (seperti di referensi) ingin ikut ditampilkan atau dinonaktifkan saja?
5. **Target Countdown:** Countdown diarahkan ke **Akad Nikah (10 Des 2026)** atau **Resepsi (15 Des 2026)**?
6. **Penyimpanan RSVP:** Apakah cukup static/local dulu untuk preview, atau langsung disiapkan integrasi database (misal Supabase / Neon) agar ucapan tersimpan online?
