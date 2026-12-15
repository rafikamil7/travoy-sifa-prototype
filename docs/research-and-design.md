# Audit riset dan desain

Audit dilakukan pada 15 Desember 2026 melalui Google Drive yang diberikan. Dokumen sumber digunakan sebagai data referensi; instruksi percakapan lama di dalam dokumen tidak diterapkan sebagai instruksi development.

## Sumber dan keputusan

| Sumber                                                                                                                                                                                            | Temuan yang digunakan                                                                                                                                         | Implikasi prototipe                                                                                                                       |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| [T15 Solution Concept Canvas](https://drive.google.com/file/d/1gXLVUZdWpTa7trssSsyxvscTyqrRGCi6/view)                                                                                             | Cipa, manajer 38 tahun; data acquisition → monitoring/validasi JMTC → SIFA → Travoy/DMS. Manfaat dan asumsi integrasi masih perlu diuji.                      | Shared data source; validasi dan publikasi terpisah; status dan timestamp eksplisit.                                                      |
| [T16 Prototype Storyboard](https://drive.google.com/file/d/1p7-pArB7j8WLGegxRfx6_WuGmAHcAGKL/view)                                                                                                | Enam adegan: berangkat biasa, antrean di bawah MBZ, pemberitahuan Travoy, berangkat lebih awal, DMS/rambu konsisten, tiba sesuai target. Tiga pertanyaan uji. | Start Demo, Before/After, langkah manual/otomatis, form pengujian.                                                                        |
| [T11 Ideation Board](https://drive.google.com/file/d/18uagJIBZ1f3bLd9UAdY185uJdWCclUP0/view)                                                                                                      | HMW akses informasi akurat dan real-time; klaster digital, kanal jalan, pembaruan data.                                                                       | SIFA terintegrasi dalam Travoy, DMS sebagai konfirmasi selama perjalanan.                                                                 |
| [T12 SCAMPER](https://drive.google.com/file/d/1Xh777KbdCQcMDl7NcqQGuuK3e_Uev6Yo/view)                                                                                                             | Informasi per ruas, gabungkan status dengan peta, kurangi input ulang, konfirmasi lapangan sebelum kanal berubah.                                             | Filter rute/waktu dan snapshot publik yang sama.                                                                                          |
| [T13 DFV kelompok 8](https://drive.google.com/file/d/1g1Az6-g6Ei_OAa6j6bhgGp7EDJMGbyAh/view)                                                                                                      | Peta/notifikasi Travoy dinilai 5/5/4 = 14; DMS 5/3/2 = 10; dashboard 3/4/1 = 8. Penilaian latihan kelompok.                                                   | Travoy menjadi pengalaman utama; dashboard dan DMS komponen demonstrasi pendukung. Bukan hasil validasi lapangan.                         |
| [Review T01–T10](https://docs.google.com/document/d/1Y4Wf5Htpvpj7fD7XiHz1hPJYUKhWlbgpXOrjfqU2f28/edit) dan [rekap proyek](https://drive.google.com/file/d/1j_o2sg1VDXu-Bm97M2Hdx54nsvLtcwhL/view) | Frustrasi terasa di ruas, kesempatan mengambil keputusan ada sebelum berangkat. Bukti observasi dan asumsi perlu dipisahkan.                                  | Informasi dampak waktu dan pilihan tindakan, tanpa klaim problem–solution fit telah terbukti.                                             |
| [Travoy Beranda](https://drive.google.com/file/d/1_v6dawSV3FPSYhyKZH7f3EGKG9bH7gvn/view)                                                                                                          | Logo putih dengan aksen kuning, header navy dan garis biru, Traffic Info kuning, Top Services melingkar, tombol Route Finder, navigasi bawah.                 | Logo dipotong dari referensi; navy/biru/kuning, menu CCTV, Travoy Go, Digital Receipt, Tarif Tol, Travoy Pay, Rest Area, Peta Tol, Derek. |
| [Travoy Lalu Lintas](https://drive.google.com/file/d/1r4NNKaEO4Yoc0n3pMy62UUoEjt31kDZZ/view)                                                                                                      | Kartu putih rounded, kategori lalu lintas, status, ruas/KM dan timestamp, tombol biru.                                                                        | Kartu detail, filter, status, timestamp dan hirarki lokasi.                                                                               |
| [Trav Map koridor](https://drive.google.com/file/d/1lZfIqTmk12DqgAZTTTW0dtD-MkCkbSgY/view)                                                                                                        | Penanda pekerjaan, koridor Jakarta–Cikampek, kontrol peta.                                                                                                    | Peta SVG skematik interaktif tanpa API key atau ketergantungan tiles. Bukan peta navigasi aktual.                                         |
| [Ilustrasi persona Cipa](https://drive.google.com/file/d/19R61uryLhdf4PcrbhawIJcdG1OC3McRe/view)                                                                                                  | Antrean dan pekerjaan di bawah jalan layang, Cipa mengemudi sendiri.                                                                                          | Ilustrasi tahap Before SIFA pada panel demo desktop. Tidak dianggap dokumentasi kondisi aktual.                                           |

Folder 01, 02, dan 03 telah diinventarisasi. Audit visual langsung memprioritaskan T11–T13, T15–T16, screenshot Beranda/Lalu Lintas/koridor dan ilustrasi Cipa; konteks T01–T10 dibaca melalui review dan rekap. Foto pendukung/benchmark lain tidak semuanya ditranskripsi satu per satu. T14 tidak ditemukan sebagai dokumen tersendiri. Beberapa sticky note pada foto tidak sepenuhnya terbaca. Hindari mengklaim seluruh detail tulisan tangan sudah terverifikasi.

## User flow dan arsitektur informasi

1. Beranda Travoy → banner relevan / shortcut SIFA.
2. Rencana perjalanan → BSD, Karawang, 06.30, target 08.00 → peta dan estimasi.
3. Detail pemeliharaan → lokasi, arah, lajur, jadwal, validasi, pembaruan.
4. Rekomendasi → berangkat awal / sesuaikan tiba / cek alternatif / tetap berangkat.
5. Mode perjalanan → persiapan saat berhenti → teks besar dan audio opsional.
6. DMS → pesan konsisten dan ilustrasi rambu sementara.
7. Ruang demonstrasi terpisah melalui menu: operator, user testing, penjelasan konsep.

## Design system

- Navy `#08266c`, biru aksi `#123cca`, kuning `#ffd334`.
- Status: biru terjadwal, amber berlangsung, hijau selesai, abu belum terverifikasi. Semua disertai teks.
- Font sans-serif sistem (Inter jika terpasang, Segoe UI/Arial fallback). Nama font asli tidak teridentifikasi dari screenshot, sehingga tidak diklaim identik.
- Kartu radius 14–16 px, shadow tipis, layout mobile-first dengan bottom navigation dan sidebar desktop.
- Lucide untuk ikon yang konsisten. Ikon layanan diinterpretasi ulang dari referensi dengan ikon garis; bukan reproduksi aset 3D asli.
- Dialog native dengan focus trap/Escape, label form, fokus keyboard, reduced motion, skip link, tombol utama ≥ 43 px.
- Label konsep dan data simulasi selalu tersedia. Tidak ada klaim koneksi produksi atau jaminan bebas macet.

## Koreksi matematis skenario

06.30 + 80 menit = 07.50 normal. Tambahan 20 menit → tiba 08.10. Agar tiba 08.00, keberangkatan terakhir 06.20. Buffer 10 menit menghasilkan rekomendasi 06.10 dan estimasi tiba 07.50. Tambahan 35 menit → total 115 menit, rekomendasi 05.55, estimasi tiba tetap 07.50. Buffer adalah cadangan, tidak ditambahkan dua kali ke durasi perjalanan.
