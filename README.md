# Travoy × SIFA

**Smart Information for Anticipation — Concept Prototype**

Prototipe fungsional pengembangan fitur Travoy untuk membantu pengguna mengantisipasi dampak pemeliharaan jalan tol sebelum dan selama perjalanan. Dibuat untuk demonstrasi Design Thinking, Jet Roadster Campus Hiring PT Jasa Marga (Persero) Tbk, Kelompok 8.

Repository: https://github.com/rafikamil7/travoy-sifa-prototype

**Live prototype:** https://rafikamil7.github.io/travoy-sifa-prototype/

**Status delivery:** repository dan website publik dengan persetujuan eksplisit pemilik pada 15 Desember 2026. GitHub Pages berhasil diterbitkan melalui GitHub Actions; `PAGES_ENABLED=true`. [Workflow deployment yang berhasil](https://github.com/rafikamil7/travoy-sifa-prototype/actions/runs/49496583625).

## Problem statement

Cipa Cipana, 38 tahun, manajer perusahaan manufaktur di BSD, menyetir sendiri menuju kawasan industri Karawang dengan jadwal rapat yang padat. Saat informasi pemeliharaan baru diketahui di jalan, kesempatan menyesuaikan perjalanan sudah terbatas.

HMW: **Bagaimana kita bisa memudahkan akses informasi bagi pengguna terkait pemeliharaan jalan tol secara akurat dan real-time?**

SIFA membantu pengguna memahami dampak terhadap waktu perjalanan dan memilih tindakan. Manfaat tersebut masih perlu diuji; prototipe tidak menjanjikan perjalanan bebas macet atau pasti tepat waktu.

## Research and design audit

[T15](https://drive.google.com/file/d/1gXLVUZdWpTa7trssSsyxvscTyqrRGCi6/view), [T16](https://drive.google.com/file/d/1p7-pArB7j8WLGegxRfx6_WuGmAHcAGKL/view), T11–T13, review/rekap T01–T10, screenshot Travoy, dan ilustrasi Cipa menjadi referensi. [Audit desain dan batas pembacaan sumber](docs/research-and-design.md) menjelaskan temuan, user flow, serta penyesuaian visual. Foto sumber internal tidak disalin ke repository; hanya potongan logo dan ilustrasi persona yang dipakai sebagai aset konsep.

## Installation

Node.js **24+** dan npm. Tidak memerlukan API key, backend, atau akun layanan eksternal.

```bash
npm ci
npm run dev
```

Buka alamat lokal yang dicetak Vite (default `http://127.0.0.1:5173`).

```bash
npm run test:unit
npx playwright install chromium
CI=true npm test
npm run build
npm run preview
```

Pengujian lokal macOS memakai Google Chrome jika `CI` tidak disetel. Untuk Linux/Windows atau Chromium Playwright, gunakan `CI=true`. Pada Windows PowerShell: `$env:CI='true'; npm test`.

## Solution architecture

```mermaid
flowchart TD
  A[Data pemeliharaan simulasi] --> B[Monitoring dan validasi JMTC simulator]
  V[CCTV, GPS, traffic counting: konseptual] -.-> B
  B --> C[Draft operator]
  C --> D{Validasi manual}
  D -->|Belum valid| C
  D -->|Valid| E[Publish snapshot]
  E --> F[SIFA shared application state]
  F --> L[LocalStorage persistence]
  F <--> BC[BroadcastChannel / storage event antartab]
  F --> G[Travoy: filter rute, waktu, estimasi, rekomendasi]
  F --> H[DMS dan ilustrasi rambu sementara]
  G --> U[Pengguna jalan]
  H --> U
```

[Detail model, publikasi, kalkulasi, dan sinkronisasi](docs/architecture.md).

## Fitur yang berfungsi

- Beranda Travoy: identitas visual, menu layanan referensi, Traffic Info, shortcut SIFA, pemberitahuan rute.
- Trip planner: BSD/Bekasi → Karawang/Bandung, tanggal, waktu berangkat, target tiba, buffer.
- Peta skematik interaktif: zoom/reset, marker, popup dan detail pekerjaan.
- Status terjadwal, berlangsung, selesai, dan belum terverifikasi; waktu pembaruan dinamis dalam WIB.
- Kalkulasi durasi, potensi keterlambatan, rekomendasi berangkat dan perbandingan waktu tiba.
- Empat pilihan tindakan; rute alternatif transparan jika belum tersedia.
- Mode perjalanan: persiapan sebelum berkendara, teks besar, high contrast, audio ucapan opsional.
- DMS dan rambu sementara: berubah mengikuti data publik, termasuk saat pekerjaan selesai.
- Dashboard: tambah/edit pekerjaan, simpan draft, validasi, publish; preview dua kanal.
- Shared state, persistence, BroadcastChannel, serta fallback storage event antartab.
- Storyboard enam adegan, Before/After, putar otomatis, langkah manual, Reset Demo.
- Prototype Testing: tiga pertanyaan T16, rating, timer keputusan, feedback, penyimpanan lokal, export CSV.
- Reset Demo mempertahankan hasil pengujian.

Menu eksisting seperti CCTV, pembayaran, tarif, dan derek membuka penjelasan ruang lingkup; bukan layanan operasional yang diimplementasikan.

## Demo walkthrough (2–3 menit)

1. **0:00–0:20:** Buka Beranda. Jelaskan Cipa dan label konsep, lalu klik **Start Demo**. Skenario direset ke BSD–Karawang, 06.30, target 08.00, tambahan 20 menit.
2. **0:20–0:40:** Adegan 1–2, **Before SIFA**. Perjalanan normal 80 menit, tetapi pemeliharaan membuat estimasi tiba 08.10.
3. **0:40–1:00:** Adegan 3, **After SIFA**. Tunjukkan info KM 39, arah Cikampek, lajur kanan, jadwal 06.00–10.00, validasi dan waktu update.
4. **1:00–1:20:** Adegan 4. Total 100 menit; rekomendasi 06.10; estimasi tiba 07.50 dengan buffer 10 menit untuk target 08.00.
5. **1:20–1:40:** Adegan 5–6. Bandingkan DMS/rambu dengan Travoy. Tunjukkan hasil kedatangan dalam simulasi. Tutup panel demo.
6. **1:40–2:20:** Buka **Dashboard Operator** pada satu tab dan **DMS** pada tab lain. Ubah **35 menit**. Simpan draft: DMS tetap 20. Klik **Validasi data → Publish ke Travoy & DMS**: kedua kanal menjadi 35, planner menjadi 115 menit dan rekomendasi 05.55.
7. **2:20–2:40:** Klik **Selesai → Validasi data → Publish**. Peringatan aktif hilang dari rencana, durasi normal kembali, DMS menampilkan pekerjaan selesai dan lajur dibuka kembali.
8. **2:40–3:00:** Tunjukkan **Prototype Testing** dan export. Gunakan **Reset Demo** untuk mengulang skenario.

Putar otomatis berpindah setiap 18 detik; enam adegan memerlukan sekitar 108 detik. Untuk presentasi 2–3 menit termasuk dashboard, gunakan langkah manual.

## User testing

Buka **Prototype Testing**. Bacakan skenario T16, mulai timer, biarkan peserta mengeksplorasi Travoy dan memilih tindakan. Hentikan timer ketika keputusan dibuat. Tampilkan DMS dan rambu, lalu catat jawaban aktual pada tiga pertanyaan, tingkat kepercayaan, kemudahan, dan feedback. Gunakan kode peserta tanpa identitas pribadi.

Simpan lokal, lalu **Export CSV** sebelum berpindah perangkat. CSV menyertakan snapshot skenario untuk menelusuri informasi yang dilihat. Tidak ada hasil peserta yang diisi otomatis. Data buatan pengujian browser berada dalam konteks browser sementara dan bukan hasil riset pengguna. [Panduan fasilitator](docs/user-testing.md).

## Deployment

GitHub Actions pada `.github/workflows/deploy.yml` menjalankan unit tests, browser tests, build, dan upload artifact. Deployment hanya berjalan ketika repository variable `PAGES_ENABLED` bernilai `true`.

1. Verifikasi paket akun mendukung Pages pada repository private. Jika tidak, pemilik harus menyetujui perubahan source menjadi publik atau meng-upgrade paket. Konfigurasi Pages tidak mengubah repository otomatis.
2. Aktifkan **Settings → Pages → Source: GitHub Actions**.
3. Set repository variable `PAGES_ENABLED=true`.
4. Jalankan workflow melalui **Actions → Validate and deploy prototype → Run workflow**, atau push ke `main`.
5. Verifikasi URL yang dikembalikan deployment. Vite memakai base relatif dan hash navigation agar halaman dapat dibuka/di-refresh di project path GitHub Pages.

Penting: repository private tidak otomatis membuat website Pages private. Periksa akses website sebelum publikasi. [Dokumentasi GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages).

## Struktur proyek

```text
src/
  components/    # peta, DMS, kartu, modal
  pages/         # seluruh layar pengguna dan operator
  features/      # shared store dan storyboard
  data/          # data simulasi awal
  hooks/         # langganan shared state
  types/         # model data
  utils/         # kalkulasi perjalanan, validasi, CSV
public/assets/   # aset konsep dari referensi
docs/            # audit, arsitektur, panduan uji, validasi
.github/workflows/
tests/           # domain dan end-to-end
```

## Known limitations

- **Tanpa koneksi produksi Jasa Marga/JMTC, backend, autentikasi/otorisasi operator, CCTV, GPS, atau traffic counting aktual.** Semua pengunjung dapat mengakses simulator operator dan mengubah simulasi browser mereka sendiri.
- **Sinkronisasi hanya antartab pada browser, profile, dan origin yang sama.** Perangkat/browser/profile lain memiliki data terpisah. Last-writer-wins pada state seluruh aplikasi; edit bersamaan dapat menimpa perubahan. Bukan desain konsistensi produksi.
- Peta berupa skema, posisi marker ilustratif; tidak layak navigasi. Menu layanan eksisting bukan implementasi operasional.
- Durasi dasar dan dampak berasal dari simulasi. Beberapa pekerjaan memakai dampak maksimum, bukan prediksi antrean. Rekomendasi konservatif memakai dampak rencana awal, tidak meramalkan berakhir/mulainya pekerjaan setelah jam berangkat diubah.
- Tidak ada rute alternatif tervalidasi; UI menjelaskan keterbatasan tersebut.
- Target tiba dianggap pada hari perjalanan yang sama. Rekomendasi melintasi hari menampilkan penanda hari. Estimasi tidak mempertimbangkan cuaca, kepadatan aktual, istirahat, atau pintu masuk/keluar rinci.
- DMS utama memilih publikasi aktif/terjadwal terbaru, atau selesai terbaru bila tidak ada aktif. Bukan pemilihan berbasis posisi papan fisik.
- Pembaruan hanya terjadi saat operator publish. Tidak ada verifikasi lapangan sungguhan atau polling real-time.
- LocalStorage dapat dihapus/dibatasi; hasil uji belum dienkripsi dan harus diexport. Timer mengukur waktu selama halaman pengujian tetap terbuka; gunakan tab pengujian terpisah agar timer tidak ter-reset.
- Audio bergantung pada dukungan Web Speech dan voice bahasa Indonesia perangkat. Tidak ada audio yang dijamin tersedia pada semua browser.
- Logo dan pola diambil/diadaptasi dari screenshot. Font asli dan ikon 3D tidak tersedia sebagai aset terpisah.
- Validasi otomatis memakai Chromium; pengujian perangkat fisik iOS/Android dan pembaca layar masih diperlukan.

## Future development

1. Uji pemahaman dan keputusan dengan pengguna; gunakan hasil untuk menilai problem–solution fit.
2. Verifikasi kebutuhan data, pemilik data, SLA update, SOP validasi/publikasi/penarikan, dan kecocokan pesan DMS dengan tim terkait.
3. Standarkan kontrak API dan event lifecycle; tambah backend, audit trail, autentikasi, kontrol peran, proteksi data, dan sinkronisasi lintas perangkat.
4. Evaluasi model estimasi dengan data lalu lintas tervalidasi, ketidakpastian, segmentasi arah dan geofence rute.
5. Integrasikan peta, notifikasi dan kanal resmi hanya setelah persetujuan serta pengujian keamanan dan operasional.

## Disclaimer

**SIFA — Concept Prototype.** Prototipe pendidikan/demonstrasi, bukan produk resmi yang sudah beroperasi. Tidak terhubung dengan sistem produksi Jasa Marga dan tidak memakai data operasional internal. Seluruh pekerjaan, estimasi, dan validasi adalah simulasi. Identitas Travoy/Jasa Marga tetap milik pemiliknya. Tidak ada lisensi redistribusi merek/aset resmi yang diberikan melalui repository ini. Jangan gunakan prototipe untuk keputusan keselamatan atau navigasi aktual. Selama mengemudi, fokus pada jalan dan patuhi rambu serta arahan petugas.

Prinsip pengembangan: **Start small, validate the improvement, standardize the process, and scale only after the value is proven.**
