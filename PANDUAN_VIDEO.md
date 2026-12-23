# Panduan rekaman presentasi Ruang Citra

Pakai citra sendiri yang memiliki objek, tepi tajam, permukaan halus, dan bila memungkinkan pencahayaan tidak seragam. Citra contoh cukup untuk demo cepat. Coba dulu semua fitur sebelum rekaman.

## 1. Pembukaan

"Pada aplikasi Ruang Citra ini, saya membuat pengolahan citra digital berbasis web dengan HTML, CSS, dan JavaScript. Semua proses dilakukan secara lokal melalui HTML Canvas, sehingga tidak memerlukan backend. Digit terakhir NPM saya adalah 5, sehingga fitur pilihan saya adalah pelacakan tepi dengan perbandingan metode Sobel dan Prewitt."

Tunjukkan kode di GitHub dan web yang telah di-deploy, kemudian unggah citra.

## 2. Fitur wajib

| Fitur (tunjukkan tiap metode) | Penjelasan singkat |
| --- | --- |
| Grayscale | Nilai RGB digabung dengan Y = 0,299R + 0,587G + 0,114B, sehingga hasil hanya intensitas. |
| Biner | Grayscale dibandingkan dengan ambang; 255 putih jika mencapai ambang, jika tidak 0 hitam. |
| HSV | Hue adalah corak warna, Saturation kejenuhan, Value kecerahan maksimum. H berasal dari posisi warna berdasarkan kanal terbesar; S = selisih maksimum-minimum dibagi V; V = maksimum RGB ternormalisasi. Pilih tiap kanal. |
| YCbCr | Y adalah luminansi; Cb dan Cr komponen perbedaan warna biru/merah. Pilih tiap kanal. |
| Aritmetika | Unggah B atau pilih Contoh B. A dan B disamakan ukurannya. Add menjumlahkan; subtract mengurangi; multiply A×B/255; divide 255×A/B, B=0 menghasilkan 0. Nilai diklem 0–255. |
| Logika | AND, OR, NOT, XOR diterapkan pada bit 8-bit di setiap kanal; NOT tidak membutuhkan B. XOR menghasilkan 1 saat dua bit berbeda. |
| Brightness | Menambah atau mengurangi konstanta terang. |
| Contrast | Mengalikan jarak nilai terhadap 128 dengan faktor kontras. |
| Negative | Membalik intensitas dengan rumus 255−A. |
| Global threshold | Ambang sama pada semua piksel. Ubah T dan tunjukkan perubahan piksel putih. |
| Adaptive threshold | Ambang berbeda sesuai rata-rata jendela lokal dikurangi C. Bandingkan dengan global pada citra dengan pencahayaan tidak merata. |
| Histogram grayscale | Frekuensi tiap intensitas 0–255. |
| Histogram RGB | Frekuensi tiap kanal merah, hijau, biru. |
| Histogram normalisasi | Frekuensi dibagi total piksel; jumlah peluang = 1. |
| Histogram matching | CDF citra grayscale A dicocokkan dengan CDF B terdekat. |
| Histogram stretching | Meregangkan rentang minimum-maksimum grayscale hingga 0–255; jika konstan, nilai dipertahankan. |
| Translasi | Menggeser posisi X dan Y. |
| Rotasi | Memutar terhadap pusat; sudut positif searah jarum jam. |
| Scaling | Mengubah dimensi, menggunakan nearest-neighbor. |
| Flipping | Mencerminkan horizontal, vertikal, atau keduanya. |

## 3. Fitur pilihan: Sobel vs Prewitt

Pilih Pelacakan Tepi → Sobel vs Prewitt.

"Saya mulai dengan mengubah citra RGB menjadi grayscale, kemudian menghitung perubahan intensitas secara horizontal dan vertikal menggunakan kernel 3 kali 3. Sobel memiliki bobot 2 pada tetangga tengah, sedangkan Prewitt menggunakan bobot seragam. Jadi, keduanya sama-sama mendeteksi gradien, tetapi pembobotannya berbeda."

Kernel:
```
Sobel Gx     Sobel Gy       Prewitt Gx   Prewitt Gy
-1  0  1     -1 -2 -1       -1  0  1     -1 -1 -1
-2  0  2      0  0  0       -1  0  1      0  0  0
-1  0  1      1  2  1       -1  0  1      1  1  1
```

"Setiap kernel dikalikan dengan piksel tetangga dan dijumlahkan. Dari Gx dan Gy saya menghitung magnitudo √(Gx²+Gy²). Untuk skala pembanding, saya membagi Sobel dengan 4 dan Prewitt dengan 3, kemudian membatasi hasil pada 0–255. Piksel yang terang menunjukkan perubahan kuat."

Demo:
1. Ambang 0: tunjukkan magnitudo.
2. Ubah ambang misalnya 60, klik Terapkan. Hasil hitam-putih menampilkan piksel yang mencapai ambang.
3. Ubah ambang 100, klik Terapkan; ambang semakin tinggi cenderung membuang tepi yang lebih lemah.
4. Jelaskan rata-rata gradien dan persentase tepi. Pada ambang 0, statistik proporsi menggunakan ambang analisis 30. Perhatikan peta selisih di bawah hasil: gradien berbeda dihitung sebelum pembulatan/clipping, sedangkan piksel hasil berbeda adalah selisih citra 8-bit. Warna kuning menunjukkan selisih besar relatif terhadap maksimum aktual. Tepi lurus bisa menghasilkan nilai sama setelah normalisasi 4 dan 3; uji pola diagonal, sudut, dan tekstur pada citra contoh.
5. Klik unduh hasil dua metode.
6. Kesimpulan: metode dengan respons lebih besar tidak selalu lebih baik. Penilaian tergantung detail, noise, dan tujuan pengolahan.

## 4. Fitur bonus: pemampatan citra

Buka menu **Pemampatan citra → JPEG vs RLE vs Huffman**.
"Saya membandingkan ketiga metode dari data RGB mentah yang sama. Ukuran sumber = lebar × tinggi × 3 byte. JPEG adalah lossy, sedangkan RLE dan Huffman adalah lossless. Ukuran file hasil dihitung dari byte file yang benar-benar terbentuk, bukan estimasi. Nilai MSE 0 dan PSNR ∞ menunjukkan data piksel sama setelah decoding."

- Atur kualitas JPEG 20, 50, 90; bandingkan ukuran, MSE, dan detail gambar. Encoder JPEG standar bawaan browser menghasilkan file .jpg nyata.
- Pilih **DCT + Kuantisasi**, turunkan kualitas dan tunjukkan matriks koefisien 8×8, matriks kuantisasi, serta hasil pembagian dan pembulatan. Koefisien nol makin banyak, sehingga pengkodean berikutnya dapat lebih efisien. Ini simulasi rekonstruksi grayscale terpisah, bukan encoder JPEG lengkap.
- Pilih **RLE** dan tunjukkan contoh pasangan (jumlah, RGB). Piksel identik berurutan disimpan sebagai satu run. Unduh file .rle dan unggah kembali untuk mendemonstrasikan decode.
- Pilih **Huffman** dan tunjukkan lima simbol yang paling sering muncul beserta kode bit. Frekuensi tinggi cenderung memiliki kode lebih pendek. Unduh .huf dan unggah kembali.
- Jelaskan bahwa lossless tidak menjamin ukuran selalu lebih kecil, tetapi menjamin data RGB setelah decode persis sama. Header juga dihitung.

## 5. Bagian kode penting

Buka `algorithms.js` dengan VS Code:
- `grayscale()`: konversi awal dari RGB.
- `arithmetic()` / `intensity()`: operasi per piksel dan clamp.
- `adaptive()`: threshold lokal menggunakan integral image.
- `histogram()`, `matching()`, `stretch()`: distribusi frekuensi dan pengolahan histogram.
- `transform()`: pemetaan koordinat.
- `kernels`: matriks Sobel dan Prewitt.
- `edge()`: iterasi tetangga 3×3, menghitung Gx/Gy, magnitudo, ambang, dan statistik tepi.
- `edgeDifference()`: menghitung beda kedua respons ternormalisasi dan membuat heatmap.

Buka `compression.js`:
- `rleEncode()`, `rleDecode()`: menyimpan dan memulihkan run RGB.
- `huffmanEncode()`, `huffmanDecode()`: frekuensi, pohon kode prefix, bitstream, rekonstruksi RGB.
- `dctQuantize()`: DCT/IDCT blok 8×8, tabel kuantisasi, dan koefisien nol.
- `qualityMetrics()`: MSE, PSNR, porsi piksel berubah.

Buka `app.js`:
- `readFile()`: membaca file, membuat Canvas, dan mengambil data RGBA.
- `renderParams()`: membuat kontrol sesuai metode.
- `run()`: memilih algoritma berdasarkan kategori dan parameter.
- `showResult()` + `draw()`: menampilkan hasil.
- `showStats()`: menghitung perbandingan hasil.
- `jpegCompress()`: encoder Canvas untuk JPEG aktual.
- `showCompression()` dan `showDifference()`: menampilkan ukuran file, kualitas, matriks dan peta selisih.
- `download()`: mengubah canvas jadi PNG; `downloadBlob()` untuk file pemampatan.

## 6. Penutup

"Kesimpulannya, aplikasi ini mencakup fitur wajib dan deteksi tepi sesuai digit NPM saya. Saya dapat membandingkan hasil secara visual maupun numerik. Program tidak menggunakan server pengolah gambar dan sudah dapat di-deploy sebagai website statis."

Gunakan narasi tersebut sebagai panduan, bukan untuk dibaca mentah; jelaskan berdasarkan gambar dan hasil aktual di video.
