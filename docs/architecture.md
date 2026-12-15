# Arsitektur sistem simulasi

## Satu sumber data

`src/features/store.ts` adalah external store React melalui `useSyncExternalStore`. State versi 1 berisi array record pekerjaan (`draft`, `published`) dan rencana perjalanan. `src/data/seed.ts` membuat satu event awal pada tanggal WIB saat aplikasi pertama dibuka. Seed tidak berjalan lagi jika state tersimpan masih valid; Reset Demo menghasilkan seed baru.

Data maintenance: `id`, `roadSegment`, `kilometer`, `direction`, `maintenanceType`, `affectedLane`, `startTime`, `estimatedEndTime`, `estimatedDelay`, `status`, `validationStatus`, `publicationStatus`, `lastUpdated`, `userRecommendation`.

Draft memiliki lifecycle `unverified → validated → published snapshot`. Setiap edit membatalkan validasi; simpan draft tidak mengubah snapshot publik sebelumnya. Publish memerlukan data valid dan validasi terbaru. Saat pekerjaan selesai, publish snapshot `completed` dengan delay 0; Travoy mengeluarkannya dari daftar aktif dan tetap menyimpannya pada riwayat Selesai. DMS menampilkan pekerjaan selesai atau pekerjaan aktif lainnya.

## Input, pemrosesan, diseminasi

- Akuisisi: operator mengisi data simulasi. CCTV, GPS, dan traffic counting adalah referensi konseptual, bukan koneksi aktual.
- Validasi: pemeriksaan field, nilai numerik dan rentang jadwal; operator menekan Validasi data. Ini tidak membuktikan kebenaran fisik lapangan.
- Pemrosesan: filter status publik/valid, ruas Jakarta–Cikampek, arah Cikampek, rentang KM di rute, tanggal dan overlap waktu perjalanan.
- Diseminasi: komponen Travoy, DMS dan rambu membaca event publik yang sama. DMS utama menggunakan pekerjaan non-selesai dengan publikasi terbaru; saat semuanya selesai, menggunakan penyelesaian terbaru.

## Estimasi

Durasi dasar: BSD–Karawang 80 menit; Bekasi–Karawang 45 menit; tujuan Bandung menambahkan 90 menit. Ini angka simulasi, bukan tarif atau durasi faktual.

Event relevan bila jadwal mulai sebelum estimasi akhir perjalanan dan jadwal selesai setelah berangkat. Delay dipakai sebagai nilai maksimum dari pekerjaan yang relevan untuk menghindari double count antrean. Rute alternatif belum tersedia.

```
total = normal + delay
plannedArrival = plannedDeparture + normal
estimatedArrival = plannedDeparture + total
recommendedDeparture = targetArrival - total - buffer
selectedArrival = selectedDeparture + total
```

Pilihan early memakai rekomendasi. Pilihan arrival/original mempertahankan waktu berangkat. Alternative menampilkan belum tersedia dan tidak mengubah estimasi rute awal. Perhitungan rekomendasi konservatif memakai delay pada rencana awal. Perubahan jadwal pekerjaan setelah penyesuaian waktu berangkat tidak diprediksi ulang secara otomatis.

Waktu event berformat datetime lokal WIB dan dikonversi dengan offset `+07:00`; timestamp update berupa ISO UTC dan diformat Asia/Jakarta. Target tiba diasumsikan pada hari yang sama. Penanda hari ditampilkan bila hasil hitung melewati batas hari.

## Persistence dan antartab

LocalStorage key: `travoy-sifa-v1`. Input state eksternal diperiksa schema, enum, waktu dan rentang. Data korup kembali ke seed. LocalStorage gagal → sesi tetap berjalan dengan peringatan keterbatasan persistence.

Setiap mutasi mendapat `revision = max(Date.now(), revision+1)` dan ID writer acak. Versi dengan revision lebih besar menang; jika sama, ID writer menjadi tie-break. BroadcastChannel menyiarkan state; storage event menyediakan fallback. Pesan diterima tidak disiarkan ulang; versi lama diabaikan. Snapshot yang diterima disimpan kembali sehingga persistence mengikuti hasil sinkronisasi. Ini last-writer-wins state keseluruhan, bukan merge kolaboratif per field.

Tidak ada jaringan backend dan tidak ada lintas perangkat. Same origin berarti skema, host dan port sama. Localhost dan GitHub Pages memiliki penyimpanan terpisah. URL hash hanya mengubah tampilan dan tidak membuat salinan sumber data.

## User testing dan keamanan

Hasil uji berada pada LocalStorage `sifa-testing-v1`, terpisah dari state demo, sehingga Reset Demo tidak menghapusnya. Tidak ada hasil prefilled. CSV berisi jawaban, rating, waktu dan snapshot state. Setiap sel di-quote; kutip ganda di-escape, formula spreadsheet diawali apostrof. Jangan masukkan identitas pribadi atau data internal ke form.

Tidak ada credential, API key atau token dalam source. Login GitHub hanya dipakai oleh CLI di luar repository untuk administrasi deployment. Operator simulator tidak memiliki otorisasi dan harus diganti sebelum penggunaan nyata. Konten form dirender React sebagai teks, tanpa raw HTML injection.
