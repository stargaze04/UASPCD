# Ruang Citra — Praktikum Pengolahan Citra Digital

Aplikasi pengolahan citra berbasis web (HTML, CSS, JavaScript, Canvas 2D). Opsi NPM berakhiran **5: pelacakan tepi**, dengan dua metode **Sobel dan Prewitt**. Tidak memakai backend, framework, CDN, API, login, atau database. Semua pengolahan dilakukan di browser.

## Menjalankan di laptop

1. Ekstrak ZIP ke folder baru.
2. Pastikan `index.html`, `style.css`, `algorithms.js`, `compression.js`, `app.js` ada di folder yang sama.
3. Klik dua kali `index.html`, atau buka folder melalui VS Code lalu gunakan Live Server (opsional).
4. Aplikasi langsung memuat contoh sintetis. Klik **Unggah citra** untuk menggunakan gambar sendiri.
5. Pilih kategori, metode, dan parameter. Klik **Terapkan**. Tombol **Reset** mengembalikan parameter metode. Untuk operasi dua citra, unggah B atau pilih Contoh B.
6. Tombol ↓ menyimpan hasil dalam PNG. Setiap metode diproses dari citra A awal, bukan dari hasil operasi sebelumnya.

## Deploy gratis dengan GitHub Pages

### A. Unggah kode program

1. Masuk ke https://github.com. Jika belum punya akun, daftar dan verifikasi email.
2. Buka https://github.com/new.
3. Pada Repository name, isi misalnya `ruang-citra-pcd`. Pilih **Public** agar GitHub Pages gratis dan dosen dapat membaca kode tanpa login.
4. Klik **Create repository**. Jika repositori kosong, klik tautan **uploading an existing file** di bagian Quick setup. Jika sudah ada file, klik **Add file > Upload files**.
5. Buka ZIP yang sudah diekstrak. Seret isi folder (minimal `index.html`, `style.css`, `algorithms.js`, `compression.js`, `app.js`; boleh tambahkan README.md, test.js, dan panduan video).
6. Pastikan `index.html` berada langsung di root repositori, bukan di dalam ZIP atau folder tambahan.
7. Isi pesan commit, lalu klik **Commit changes**.
8. URL repositori adalah tautan kode program, contoh: `https://github.com/USERNAME/ruang-citra-pcd`. Ganti USERNAME dengan nama akun GitHub sendiri.

### B. Publikasikan aplikasi

1. Buka repositori tadi, pilih **Settings**.
2. Pada menu kiri, pilih **Pages**.
3. Di bagian Build and deployment, ubah Source ke **Deploy from a branch**.
4. Pada Branch, pilih **main** (atau branch default yang terlihat), folder **/(root)**, klik **Save**.
5. Tunggu proses publikasi selesai. Cek tab **Actions** jika belum muncul. Setelah berhasil, kembali ke Settings > Pages dan klik **Visit site**.
6. Biasanya URL berbentuk `https://USERNAME.github.io/ruang-citra-pcd/`.
7. Buka URL tersebut di tab incognito untuk memastikan dapat diakses tanpa login, kemudian coba unggah gambar, pelacakan tepi, dan unduh hasil.

Panduan resmi: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

### C. Isi Google Form

| Kolom | Isi |
| --- | --- |
| Tautan Web | URL GitHub Pages yang sudah aktif |
| Tautan Kode Program | URL repositori GitHub yang berisi kode |
| Tautan Video | URL video presentasi; atur visibilitas agar dosen dapat membukanya |
| Tanggal Video Diunggah | Tanggal upload yang sebenarnya |

Contoh di atas bukan link yang sudah di-deploy. Gunakan link asli dari akun Anda.

### Jika gagal

- 404: pastikan branch/root benar, `index.html` berada langsung di root, dan deploy di Actions selesai.
- Tampilan polos: cek `style.css` ikut terunggah dan kapitalisasi nama file sama.
- Tombol tidak merespons: cek `algorithms.js`, `compression.js`, dan `app.js` ikut terunggah serta buka DevTools Console.
- Perubahan belum tampil: commit perubahan, tunggu deploy selesai, refresh dengan Ctrl+F5.

## Cakupan fitur

| Kategori | Metode |
| --- | --- |
| Konversi warna | RGB → Grayscale, Biner, HSV (kanal H/S/V), YCbCr (kanal Y/Cb/Cr) |
| Aritmetika | Add, subtract, multiply, divide |
| Logika | AND, OR, NOT, XOR |
| Intensitas | Brightness, Contrast, Negative |
| Ambang | Global, Adaptive |
| Histogram | Grayscale, RGB, Normalisasi, Matching/Specification, Stretching |
| Geometri | Translasi, Rotasi, Scaling, Flipping |
| Pilihan NPM 5 | Sobel dan Prewitt; perbandingan langsung dan peta selisih gradien |
| Bonus | JPEG nyata, simulasi DCT + kuantisasi, RLE dan Huffman; perbandingan ukuran serta kualitas |

## Susunan kode

- `index.html`: struktur antarmuka, canvas, input file, dan tombol.
- `style.css`: desain, layout responsif, serta gaya tampilan.
- `algorithms.js`: semua rumus PCD. Fungsi menerima objek berisi width, height, dan data RGBA. Tidak bergantung pada DOM.
- `compression.js`: encode/decode RLE & Huffman, DCT/IDCT dan kuantisasi, MSE & PSNR.
- `app.js`: mengelola pilihan metode, membaca gambar, menghubungkan parameter, memanggil algoritma, dan menggambar hasil/histogram.
- `test.js`: pengujian numerik algoritma dengan Node.js. Jalankan `node test.js` (opsional; tidak dibutuhkan untuk menggunakan web).
- `PANDUAN_VIDEO.md`: alur rekaman dan materi penjelasan.

## Keputusan implementasi

- Gambar masukan dibatasi maksimum 1000 px pada sisi terpanjang untuk menjaga performa. Foto dengan transparansi diratakan di atas putih.
- RGB memakai 8-bit per kanal. Hasil aritmetika diklem ke 0–255. Perkalian dan pembagian memakai normalisasi 255; pembagi nol menghasilkan 0.
- Operasi aritmetika/logika dua citra menyesuaikan ukuran B ke A dengan nearest-neighbor; histogram matching menggunakan distribusi grayscale sehingga tidak membutuhkan ukuran yang sama.
- HSV dan YCbCr divisualisasikan satu per satu sebagai grayscale agar setiap kanal dapat diamati. Nilai H diskalakan dari 0–360° ke 0–255, S/V dari 0–1 ke 0–255.
- Adaptive thresholding memakai rata-rata lokal dikurangi konstanta C dan integral image.
- Histogram matching dan stretching menggunakan grayscale. Histogram normalisasi adalah distribusi peluang, bukan equalization.
- Translasi/rotasi mempertahankan ukuran kanvas dengan area kosong berwarna hitam. Scaling mengubah ukuran, flipping mencerminkan posisi.
- Edge detection: Sobel (bobot pusat 2) vs Prewitt (bobot pusat 1). Magnitudo dibagi 4 dan 3 secara berurutan, diklem ke 0–255. Batas citra menggunakan piksel terdekat. Ambang 0 = magnitudo, ambang lebih besar dari 0 = biner. Saat magnitudo diperlihatkan, statistik jumlah tepi memakai ambang analisis tetap 30.
- Aplikasi menunjukkan perbandingan, tidak menentukan metode yang mutlak terbaik. Bonus pemampatan disertakan mulai versi revisi.

## Pemampatan citra — bonus

Buka menu **Pemampatan citra**.

- **JPEG vs RLE vs Huffman**: membandingkan tiga file aktual dengan dasar yang sama (3 × W × H byte RGB mentah, bukan ukuran file PNG/JPG yang diunggah). Preview menunjukkan rekonstruksi JPEG; dua hasil lossless dipastikan identik melalui decode dan MSE 0.
- **JPEG (Lossy)**: atur kualitas 1–100; encoder JPEG bawaan canvas browser membuat file .jpg nyata. Rasio dan penghematan dihitung menggunakan ukuran Blob termasuk header.
- **DCT + Kuantisasi**: demonstrasi matematis tersendiri, menggunakan grayscale, blok 8×8, level shift −128, DCT, pembagian dengan tabel kuantisasi luminansi, pembulatan, dekuantisasi, IDCT dan level shift +128. Tiga matriks memperlihatkan koefisien DCT, tabel kuantisasi, dan koefisien hasil kuantisasi. Pilih blok X/Y dari 0 hingga 7 (dijepit pada batas citra). Persentase koefisien nol bukan ukuran file; simulasi ini tidak mengeluarkan bitstream JPEG.
- **RLE (Lossless)**: menyimpan run piksel RGB berurutan yang identik sebagai count 16-bit + warna RGB 24-bit; header memuat magic dan dimensi. File .rle dapat diunduh dan diunggah kembali.
- **Huffman (Lossless)**: frekuensi byte RGB membentuk pohon prefix yang deterministik; bitstream dipadatkan ke byte dan disimpan bersama header/dimensi/tabel frekuensi. File .huf dapat diunduh dan diunggah kembali.
- Rasio = ukuran RGB mentah / ukuran file; penghematan = (1 − ukuran file / ukuran RGB mentah) × 100%. File lossless dapat membesar karena pola data atau overhead header.
- MSE merupakan rata-rata kuadrat selisih setiap kanal RGB hasil decode terhadap sumber; PSNR = 10 log10(255²/MSE). MSE 0 dan PSNR tak hingga berarti piksel RGB identik. Pada DCT, pembanding adalah grayscale asli, bukan RGB asli.
- Lossless berlaku pada data RGB yang sudah dimuat aplikasi (sesudah resize/flatten bila ada), bukan file asli berikut metadata/alpha.

## Perbedaan Sobel dan Prewitt

Pada tepi horizontal atau vertikal ideal, bobot Sobel berjumlah 4 dan Prewitt 3. Normalisasi masing-masing dengan 4 dan 3 bisa menghasilkan magnitudo persis sama. Perbedaan lebih terlihat pada sudut, pola diagonal, noise, dan tekstur. Contoh bawaan menambahkan pola diagonal/noise deterministik, sehingga cocok untuk demonstrasi.

Peta selisih menghitung |Sobel − Prewitt| pada respons gradien ternormalisasi *sebelum* pembulatan dan clipping. Skalanya relatif terhadap maksimum aktual (ditampilkan di legenda). Angka gradien berbeda memakai toleransi 0,01; piksel hasil berbeda dihitung dari hasil 8-bit yang benar-benar ditampilkan. Peta selisih bukan filter baru dan tidak mengubah kedua hasil.
