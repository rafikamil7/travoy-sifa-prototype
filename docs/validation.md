# Pemeriksaan prototipe

Validasi dilakukan 15 Desember 2026 pada macOS menggunakan Google Chrome dan pada GitHub Actions Linux menggunakan Chromium melalui Playwright. Hasil ini memvalidasi perilaku perangkat lunak, bukan pemahaman pengguna atau dampak lalu lintas aktual.

## Hasil

- Build produksi TypeScript + Vite: lulus.
- Unit tests: 6 lulus (waktu dan buffer, delay 20/35, selesai/draft/invalid, filter arah/ruas/jadwal, multi-event, hari berbeda, escaping CSV).
- Browser tests: 7 lulus setelah perubahan akhir fitur (14,6 detik pada run terakhir sebelum upload).
- Sinkronisasi tab: diuji operator, DMS dan Travoy pada tiga halaman dalam satu browser context.
- Draft tetap privat sampai divalidasi dan dipublikasikan; update KM 39 → 41 dan delay 20 → 35 baru tampil setelah publish.
- Delay 35: total 115 menit, rekomendasi 05.55; hasil tetap setelah reload.
- Pekerjaan selesai: DMS berubah ke selesai/lajur dibuka, peringatan rute ditarik, total kembali 80 menit, riwayat selesai tersedia.
- Tambah draft baru: tidak muncul di preview publik sebelum publish.
- Jadwal tidak valid: ditolak. Status terjadwal memakai pesan rencana, bukan klaim lajur sedang ditutup.
- Form testing: input jawaban aktual, timer, simpan dan export CSV; Reset Demo mempertahankan hasil.
- Seluruh halaman, marker/popup peta, bottom sheet, pilihan tindakan, mode perjalanan dan enam langkah storyboard: berfungsi.
- Overflow horizontal: tidak ditemukan pada seluruh halaman dengan viewport 320, 390, 768, 1440 px.
- BroadcastChannel dimatikan: fallback storage event lulus.
- LocalStorage korup: fallback seed lulus.
- Audit source: tidak ditemukan credential, API key, private key atau data operasional internal pada source/aset yang akan diunggah.
- Pemeriksaan visual: Beranda desktop 1440 px, Beranda seluler 390 px, dashboard operator seluler; teks dan navigasi ditinjau langsung dari screenshot.

## Verifikasi CI GitHub

[Workflow validasi 368aef6](https://github.com/rafikamil7/travoy-sifa-prototype/actions/runs/49495433499) selesai **success** pada 15 Desember 2026. `npm ci`, enam unit tests, tujuh browser tests, build produksi, dan upload Pages artifact semuanya lulus. Deployment dilewati karena `PAGES_ENABLED` belum diaktifkan.

Run CI pertama menemukan overflow 34 px pada form operator 320 px di Linux. Perbaikan membuat grid dan label dapat menyusut serta menumpuk field pada layar terkecil. Run CI di atas memverifikasi perbaikannya; tidak ada overflow pada empat viewport yang diuji.

## Jalankan ulang

```bash
npm ci
npm run test:unit
CI=true npx playwright install chromium
CI=true npm test
npm run build
```

Di macOS, `npm test` tanpa CI menggunakan Chrome terpasang. Di GitHub Actions CI menggunakan Chromium Playwright. Tidak ada hasil uji manusia di repository; browser tests memakai data sintetis dalam profil sementara.

## Batas pemeriksaan

Belum ada validasi lapangan, wawancara peserta aktual, uji perangkat fisik, Safari/Firefox, audit pembaca layar lengkap atau audit keamanan produksi. Audio tergantung perangkat dan voice yang tersedia. Sinkronisasi lintas perangkat tidak diimplementasikan. Integrasi GitHub Pages harus diverifikasi terpisah setelah aktivasi hosting.

## Status hosting

Repository private berhasil dibuat. Aktivasi GitHub Pages dari private repository ditolak GitHub dengan HTTP 422: “Your current plan does not support GitHub Pages for this repository.” Pemilik kemudian memberi persetujuan eksplisit untuk membuat repository dan website publik pada 15 Desember 2026. Visibilitas diubah ke public, Pages diaktifkan dengan source GitHub Actions, dan `PAGES_ENABLED=true`.

## Deployment dan pemeriksaan situs publik

[Deployment 49496583625](https://github.com/rafikamil7/travoy-sifa-prototype/actions/runs/49496583625) berhasil: validasi 38 detik dan deploy 9 detik.

Live URL: https://rafikamil7.github.io/travoy-sifa-prototype/

Pemeriksaan Chrome langsung pada situs publik mengonfirmasi HTTP 200, sembilan layar dapat diakses, tanpa overflow pada 320/390/1440 px, draft tidak bocor ke DMS, sinkronisasi antartab, delay 35 menit menghasilkan total 115 menit, dan penyelesaian pekerjaan mengembalikan total 80 menit. Tidak ada error JavaScript atau respons HTTP gagal dalam pemeriksaan tersebut. Konteks browser pengujian terpisah; perubahan simulasi tidak memengaruhi browser pengunjung lain.

Jalankan ulang pemeriksaan deployment (memerlukan Chrome pada macOS, atau Chromium Playwright jika `CI=true`):

```bash
node scripts/live-check.mjs https://rafikamil7.github.io/travoy-sifa-prototype/
```
