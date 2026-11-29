# 🔎 Filter Formasi CPNS 2026

### Temukan formasi yang tepat untukmu—lebih cepat, lebih terarah.

Dashboard mandiri untuk mencari peluang CASN berdasarkan instansi, jabatan, lokasi, pendidikan, jenis formasi, dan jumlah kebutuhan. Tandai formasi pilihan, bandingkan kebutuhan, lalu buka detailnya.

<p align="center">
  <a href="https://sscasn-six.vercel.app/">
    <img src="README-preview.jpg" alt="Pratinjau dashboard Filter Formasi CPNS 2026" width="100%">
  </a>
</p>

<p align="center">
  <a href="https://sscasn-six.vercel.app/"><strong>🌐 Buka Dashboard</strong></a>
  &nbsp;·&nbsp;
  <a href="https://sscasn.bkn.go.id/"><strong>Situs Resmi SSCASN</strong></a>
</p>

## Fitur

- Cari dan filter data berdasarkan seleksi, instansi, jabatan, lokasi, jenis formasi, pengadaan, pendidikan, dan jumlah kebutuhan.
- Lihat saran pendidikan dan jurusan dari data yang dimuat.
- Urutkan kebutuhan dari yang terbanyak atau tersedikit.
- Ekspor hasil yang sudah difilter ke CSV untuk dibandingkan lebih lanjut.
- Simpan formasi pilihan di browser dan tampilkan kembali kapan saja.
- Lihat ringkasan kebutuhan, pelamar, rasio, dan detail formasi jika sumber menyediakannya.
- Gunakan dashboard responsif di desktop maupun ponsel.
- Muat snapshot data SSCASN melalui endpoint PHP; cache lokal diperbarui maksimal setiap 15 menit dan data terakhir tetap disajikan jika sumber sedang gagal.

## Menjalankan secara lokal

Persyaratan: PHP 8.1+ dengan HTTPS streams aktif. Tidak diperlukan Laravel, Composer, Node.js, atau proses build.

```bash
php -S 127.0.0.1:8000
```

Buka `http://127.0.0.1:8000`. PHP native menyajikan halaman dan endpoint JSON. Snapshot disimpan di direktori temporary sistem, bukan di repository.

Opsional: atur `SSCASN_API_URL` untuk memakai endpoint JSON lain dengan properti `data` berupa array, atau `SSCASN_CACHE_SECONDS` untuk mengubah interval cache (60–86400 detik; default 900).

## Berkas utama

- `app.ts` — antarmuka, filter, statistik, pagination, detail, dan pilihan formasi. Ditulis dalam subset TypeScript yang juga valid sebagai JavaScript, jadi berjalan langsung tanpa bundler.
- `index.php` — front controller PHP native dan proxy/cache untuk data publik SSCASN.
- `app.js` — menu ponsel, tombol kembali ke atas, serta indikator koneksi.
- `app.css` — gaya responsif dashboard.
- `dashboard.blade.php` — shell HTML yang dimuat sebagai template PHP biasa. Ekstensi Blade dipertahankan untuk kebutuhan repository, tanpa Laravel maupun engine Blade.

## Teknologi

PHP native, TypeScript, JavaScript, CSS, dan template HTML ber-ekstensi Blade. Aplikasi ini tidak memakai Laravel.

> Proyek ini merupakan dashboard independen. Informasi resmi dan proses pendaftaran tetap mengacu pada situs SSCASN BKN.
