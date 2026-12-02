<div align="center">

# 💍 Laila & Rahmad

**Website Undangan Pernikahan Digital yang Elegan, Cepat, dan Responsif**

[![Astro](https://img.shields.io/badge/Astro-Static%20Site-BC52EE?style=for-the-badge&logo=astro&logoColor=white)](https://astro.build/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![CSS3](https://img.shields.io/badge/CSS-Custom%20Styling-1572B6?style=for-the-badge&logo=css3&logoColor=white)](https://developer.mozilla.org/id/docs/Web/CSS)
[![License](https://img.shields.io/badge/License-MIT-4CAF50?style=for-the-badge)](LICENSE)

</div>

---

## 🎯 Tentang Proyek Ini

**Laila-Rahmad** adalah website undangan pernikahan digital yang dirancang khusus untuk pasangan **Laila & Rahmad**. Website ini menghadirkan pengalaman undangan yang modern, elegan, dan mudah diakses oleh para tamu dari mana saja, kapan saja.

Dibangun dengan arsitektur **Static Site Generation (SSG)** menggunakan **Astro** dan **TypeScript**, website ini menghasilkan output HTML murni yang sangat ringan, cepat dimuat, dan ramah SEO. Desain mengusung **tema biru elegan** yang memberikan kesan tenang, romantis, dan profesional.

---

## ✨ Fitur Utama

| Fitur | Deskripsi |
|---------|-------------|
| 💙 **Tema Biru Elegan** | Palet warna biru yang menawan, menciptakan suasana romantis dan classy untuk acara pernikahan. |
| ⚡ **Performa Maksimal** | Output statis murni dari Astro, memastikan *loading time* yang sangat cepat bahkan di koneksi lambat. |
| 📱 **Fully Responsive** | Tampilan optimal di semua perangkat, dari smartphone hingga desktop. |
| 🗺️ **Detail Acara Lengkap** | Informasi waktu, lokasi, dan rundown acara pernikahan yang jelas dan mudah dibaca. |
| 💌 **RSVP & Ucapan** | *(Jika ada)* Formulir konfirmasi kehadiran dan buku tamu digital untuk ucapan dari para tamu. |
| 🎵 **Galeri Foto** | *(Jika ada)* Menampilkan momen-momen indah pasangan sebelum hari H. |
| 🎨 **Animasi Halus** | Transisi dan efek scroll yang memperkaya pengalaman pengguna tanpa mengorbankan performa. |

---

## 🛠️ Tech Stack

| Komponen | Teknologi | Deskripsi |
| :--- | :--- | :--- |
| **Framework** | [Astro](https://astro.build/) | Static Site Generator tercepat dengan *zero JS by default* |
| **Bahasa** | [TypeScript](https://www.typescriptlang.org/) | Type-safety untuk data & komponen |
| **Styling** | CSS Kustom | Desain tema biru yang unik dan personal |
| **Dokumentasi** | PRD (Product Requirements Document) | Spesifikasi kebutuhan produk yang terstruktur |

---

## 📂 Struktur Proyek

```text
Laila-Rahmad/
├── public/                 # Aset statis (gambar pasangan, favicon, musik latar, fonts)
├── src/
│   ├── components/         # Komponen UI modular (Hero, Couple, Event, Gallery, RSVP, Footer)
│   ├── layouts/
│   │   └── Base.astro      # Shell HTML utama, meta tags SEO, dan global styles
│   ├── pages/
│   │   └── index.astro     # Halaman utama undangan
│   └── styles/
│       └── global.css      # Design tokens (tema biru) dan utilitas CSS
├── PRD.md                  # 📋 Product Requirements Document (spesifikasi fitur & kebutuhan)
├── astro.config.mjs        # Konfigurasi Astro & integrasi
├── package.json            # Dependensi dan skrip npm
├── tsconfig.json           # Konfigurasi TypeScript
└── README.md               # Dokumentasi utama ini
